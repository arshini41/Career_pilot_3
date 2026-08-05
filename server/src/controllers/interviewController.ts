import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { getSupabaseUserClient } from "../utils/supabase";
import { InterviewSetupSchema, StudentAnswerSchema } from "../validation/schemas";
import {
  generateInterviewQuestion,
  evaluateStudentAnswer,
  generateFinalReport
} from "../services/gemini";

/**
 * Start a new interview session and generate the first question.
 */
export const startInterview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = InterviewSetupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid interview setup data", details: parsed.error.format() });
    }

    const { targetRole, interviewType, topic, difficulty, totalQuestions } = parsed.data;
    const supabase = getSupabaseUserClient(req.token!);

    // 1. Fetch student profile to check onboarding and experience level
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("experience_level, weak_technologies")
      .eq("id", req.user!.id)
      .single();

    if (profileError || !profile) {
      return res.status(400).json({ error: "Please complete onboarding/profile setup first." });
    }

    // 2. Create the interview session in the DB
    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .insert({
        user_id: req.user!.id,
        target_role: targetRole,
        interview_type: interviewType,
        topic,
        difficulty,
        total_questions: totalQuestions,
        current_question_number: 0,
        status: "in_progress",
        processing_status: "generating_question",
      })
      .select()
      .single();

    if (sessionError || !session) throw sessionError;

    // Send status response to client before async call so they get the ID immediately
    // Wait, the client wants a synchronous response for start, but we can do it synchronously or run it in background.
    // Generating the first question synchronously in the start request is standard and simple,
    // so the client receives the first question in the initial response.
    try {
      // 3. Call Gemini to generate the first question
      const firstQuestion = await generateInterviewQuestion({
        targetRole,
        interviewType,
        topic,
        difficulty,
        experienceLevel: profile.experience_level,
        previousQuestions: [],
        weakAreas: profile.weak_technologies || [],
      });

      // 4. Save question to database
      const { data: savedQuestion, error: questionError } = await supabase
        .from("interview_questions")
        .insert({
          session_id: session.id,
          user_id: req.user!.id,
          question: firstQuestion.question,
          topic: firstQuestion.topic,
          difficulty: firstQuestion.difficulty,
          skill_tested: firstQuestion.skill_tested,
          expected_points: firstQuestion.expected_points,
          question_order: 1,
        })
        .select()
        .single();

      if (questionError || !savedQuestion) throw questionError;

      // 5. Update session question number and status
      const { error: updateError } = await supabase
        .from("interview_sessions")
        .update({
          current_question_number: 1,
          processing_status: "question_ready",
        })
        .eq("id", session.id);

      if (updateError) throw updateError;

      // Clean the expected_points before sending to frontend
      const cleanedQuestion = { ...savedQuestion };
      delete cleanedQuestion.expected_points;

      return res.status(201).json({
        session: { ...session, current_question_number: 1, processing_status: "question_ready" },
        question: cleanedQuestion,
      });
    } catch (geminiError: any) {
      // Mark session as failed if first question generation fails
      await supabase
        .from("interview_sessions")
        .update({ status: "failed", processing_status: "failed" })
        .eq("id", session.id);
      throw geminiError;
    }
  } catch (error: any) {
    console.error("Start Interview Error:", error.message);
    return res.status(500).json({ error: error.message || "Failed to start interview session." });
  }
};

/**
 * List all interview sessions for the current user.
 */
export const getInterviews = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const supabase = getSupabaseUserClient(req.token!);
    const { data: sessions, error } = await supabase
      .from("interview_sessions")
      .select("*")
      .eq("user_id", req.user!.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return res.status(200).json(sessions);
  } catch (error: any) {
    console.error("GET Interviews Error:", error.message);
    return res.status(500).json({ error: "Failed to retrieve interviews." });
  }
};

/**
 * Get detailed session info (including clean questions and evaluations).
 */
export const getInterviewDetails = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseUserClient(req.token!);

    // Fetch session
    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .select("*")
      .eq("id", id)
      .eq("user_id", req.user!.id)
      .single();

    if (sessionError || !session) {
      return res.status(404).json({ error: "Interview session not found or access denied." });
    }

    // Fetch questions
    const { data: questions, error: questionsError } = await supabase
      .from("interview_questions")
      .select("*")
      .eq("session_id", id)
      .order("question_order", { ascending: true });

    if (questionsError) throw questionsError;

    // Fetch answers
    const { data: answers, error: answersError } = await supabase
      .from("interview_answers")
      .select("*")
      .eq("session_id", id);

    if (answersError) throw answersError;

    // Clean questions by hiding expected_points unless the session is completed or the answer for that question is already submitted
    const cleanedQuestions = questions.map(q => {
      const isAnswered = answers.some(ans => ans.question_id === q.id);
      const reveal = isAnswered || session.status === "completed";
      if (!reveal) {
        const cleaned = { ...q };
        delete cleaned.expected_points;
        return cleaned;
      }
      return q;
    });

    return res.status(200).json({
      session,
      questions: cleanedQuestions,
      answers,
    });
  } catch (error: any) {
    console.error("GET Interview Details Error:", error.message);
    return res.status(500).json({ error: "Failed to retrieve interview details." });
  }
};

/**
 * Generate the next question for an active session.
 */
export const generateNextQuestion = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseUserClient(req.token!);

    // 1. Fetch active session
    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .select("*")
      .eq("id", id)
      .eq("user_id", req.user!.id)
      .single();

    if (sessionError || !session) {
      return res.status(404).json({ error: "Session not found." });
    }

    if (session.status !== "in_progress") {
      return res.status(400).json({ error: "Interview session is not active." });
    }

    // 2. Fetch questions already generated
    const { data: questions, error: questionsError } = await supabase
      .from("interview_questions")
      .select("*")
      .eq("session_id", id)
      .order("question_order", { ascending: true });

    if (questionsError) throw questionsError;

    const nextOrder = questions.length + 1;
    if (nextOrder > session.total_questions) {
      return res.status(400).json({ error: "All questions have already been generated." });
    }

    // Check if the next question is already generated (for page refresh resiliency)
    if (session.current_question_number >= nextOrder) {
      const existingQuestion = questions.find(q => q.question_order === nextOrder);
      if (existingQuestion) {
        const cleaned = { ...existingQuestion };
        delete cleaned.expected_points;
        return res.status(200).json(cleaned);
      }
    }

    // 3. Mark session as generating_question
    await supabase
      .from("interview_sessions")
      .update({ processing_status: "generating_question" })
      .eq("id", id);

    try {
      // 4. Fetch user profile for experience level & weaknesses
      const { data: profile } = await supabase
        .from("profiles")
        .select("experience_level, weak_technologies")
        .eq("id", req.user!.id)
        .single();

      const previousQuestionsText = questions.map(q => q.question);

      // 5. Generate question
      const newQuestion = await generateInterviewQuestion({
        targetRole: session.target_role,
        interviewType: session.interview_type,
        topic: session.topic,
        difficulty: session.difficulty,
        experienceLevel: profile?.experience_level || "Entry Level",
        previousQuestions: previousQuestionsText,
        weakAreas: profile?.weak_technologies || [],
      });

      // 6. Save question
      const { data: savedQuestion, error: saveError } = await supabase
        .from("interview_questions")
        .insert({
          session_id: id,
          user_id: req.user!.id,
          question: newQuestion.question,
          topic: newQuestion.topic,
          difficulty: newQuestion.difficulty,
          skill_tested: newQuestion.skill_tested,
          expected_points: newQuestion.expected_points,
          question_order: nextOrder,
        })
        .select()
        .single();

      if (saveError || !savedQuestion) throw saveError;

      // 7. Update session
      await supabase
        .from("interview_sessions")
        .update({
          current_question_number: nextOrder,
          processing_status: "question_ready",
        })
        .eq("id", id);

      const cleaned = { ...savedQuestion };
      delete cleaned.expected_points;

      return res.status(201).json(cleaned);
    } catch (geminiError: any) {
      await supabase
        .from("interview_sessions")
        .update({ processing_status: "failed" })
        .eq("id", id);
      throw geminiError;
    }
  } catch (error: any) {
    console.error("Generate Next Question Error:", error.message);
    return res.status(500).json({ error: error.message || "Failed to generate next question." });
  }
};

/**
 * Submit answer for the active question and evaluate it.
 */
export const submitAnswer = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const parsed = StudentAnswerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid submission data", details: parsed.error.format() });
    }

    const { questionId, studentAnswer } = parsed.data;
    const supabase = getSupabaseUserClient(req.token!);

    // 1. Check if answer already exists to prevent duplicate submissions
    const { data: existingAnswer } = await supabase
      .from("interview_answers")
      .select("id")
      .eq("question_id", questionId)
      .maybeSingle();

    if (existingAnswer) {
      return res.status(400).json({ error: "Answer for this question has already been submitted." });
    }

    // 2. Fetch the question details (need the expected points)
    const { data: question, error: questionError } = await supabase
      .from("interview_questions")
      .select("*")
      .eq("id", questionId)
      .eq("session_id", id)
      .single();

    if (questionError || !question) {
      return res.status(404).json({ error: "Question not found." });
    }

    // 3. Mark session as evaluating_answer
    await supabase
      .from("interview_sessions")
      .update({ processing_status: "evaluating_answer" })
      .eq("id", id);

    try {
      // 4. Fetch profile for experience level
      const { data: profile } = await supabase
        .from("profiles")
        .select("experience_level")
        .eq("id", req.user!.id)
        .single();

      // 5. Call Gemini to evaluate answer
      const evaluation = await evaluateStudentAnswer({
        question: question.question,
        expectedPoints: question.expected_points as string[],
        studentAnswer,
        experienceLevel: profile?.experience_level || "Entry Level",
      });

      // 6. Save answer evaluation
      const { data: savedAnswer, error: saveError } = await supabase
        .from("interview_answers")
        .insert({
          question_id: questionId,
          session_id: id,
          user_id: req.user!.id,
          student_answer: studentAnswer,
          score: evaluation.score,
          result: evaluation.result,
          correct_points: evaluation.correct_points,
          missing_points: evaluation.missing_points,
          incorrect_points: evaluation.incorrect_points,
          technical_feedback: evaluation.technical_feedback,
          communication_feedback: evaluation.communication_feedback,
          improved_answer: evaluation.improved_answer,
          follow_up_question: evaluation.follow_up_question || null,
          recommended_topic: evaluation.recommended_topic,
        })
        .select()
        .single();

      if (saveError || !savedAnswer) throw saveError;

      // 7. Update user progress metrics for this topic
      const { data: progress } = await supabase
        .from("progress")
        .select("*")
        .eq("user_id", req.user!.id)
        .eq("topic", question.topic)
        .maybeSingle();

      const scoreNum = Number(evaluation.score);

      if (progress) {
        const newAttempts = progress.attempts + 1;
        const newAvg = Math.round((((Number(progress.average_score) * progress.attempts) + scoreNum) / newAttempts) * 10) / 10;
        const newBest = Math.max(Number(progress.best_score), scoreNum);

        await supabase
          .from("progress")
          .update({
            attempts: newAttempts,
            average_score: newAvg,
            best_score: newBest,
            last_attempted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", progress.id);
      } else {
        await supabase
          .from("progress")
          .insert({
            user_id: req.user!.id,
            topic: question.topic,
            attempts: 1,
            average_score: scoreNum,
            best_score: scoreNum,
            last_attempted_at: new Date().toISOString(),
          });
      }

      // 8. Update session status back to waiting (or saving_result etc.)
      await supabase
        .from("interview_sessions")
        .update({ processing_status: "waiting" })
        .eq("id", id);

      return res.status(201).json(savedAnswer);
    } catch (geminiError: any) {
      await supabase
        .from("interview_sessions")
        .update({ processing_status: "failed" })
        .eq("id", id);
      throw geminiError;
    }
  } catch (error: any) {
    console.error("Submit Answer Error:", error.message);
    return res.status(500).json({ error: error.message || "Failed to submit answer." });
  }
};

/**
 * Complete the interview, aggregate scores, and generate final report.
 */
export const completeInterview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseUserClient(req.token!);

    // 1. Fetch session
    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .select("*")
      .eq("id", id)
      .eq("user_id", req.user!.id)
      .single();

    if (sessionError || !session) {
      return res.status(404).json({ error: "Session not found." });
    }

    if (session.status === "completed") {
      return res.status(200).json(session); // Already completed
    }

    // 2. Fetch all questions and answers to build aggregates
    const { data: questions, error: questionsError } = await supabase
      .from("interview_questions")
      .select("id, question, topic")
      .eq("session_id", id)
      .order("question_order", { ascending: true });

    const { data: answers, error: answersError } = await supabase
      .from("interview_answers")
      .select("*")
      .eq("session_id", id);

    if (questionsError || answersError) throw new Error("Failed to load session details.");

    if (answers.length < session.total_questions) {
      return res.status(400).json({ error: "Cannot complete session. Not all questions have been answered." });
    }

    // 3. Mark session as generating_feedback
    await supabase
      .from("interview_sessions")
      .update({ processing_status: "generating_feedback" })
      .eq("id", id);

    try {
      // 4. Map questions and answers to format for final report generation
      const interviewResults = questions.map((q) => {
        const ans = answers.find((a) => a.question_id === q.id)!;
        return {
          question: q.question,
          studentAnswer: ans.student_answer,
          score: Number(ans.score),
          technicalFeedback: ans.technical_feedback,
          communicationFeedback: ans.communication_feedback,
        };
      });

      // 5. Generate report
      const report = await generateFinalReport({
        targetRole: session.target_role,
        interviewType: session.interview_type,
        difficulty: session.difficulty,
        interviewResults,
      });

      // 6. Save report in DB and update session status to completed
      const { data: updatedSession, error: updateError } = await supabase
        .from("interview_sessions")
        .update({
          overall_score: report.overall_score,
          performance_level: report.performance_level,
          technical_summary: report.technical_summary,
          communication_summary: report.communication_summary,
          strong_areas: report.strong_areas,
          weak_areas: report.weak_areas,
          topics_to_revise: report.topics_to_revise,
          next_difficulty: report.next_difficulty,
          final_message: report.final_message,
          status: "completed",
          processing_status: "completed",
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (updateError || !updatedSession) throw updateError;

      return res.status(200).json(updatedSession);
    } catch (geminiError: any) {
      await supabase
        .from("interview_sessions")
        .update({ processing_status: "failed" })
        .eq("id", id);
      throw geminiError;
    }
  } catch (error: any) {
    console.error("Complete Interview Error:", error.message);
    return res.status(500).json({ error: error.message || "Failed to complete interview session." });
  }
};
