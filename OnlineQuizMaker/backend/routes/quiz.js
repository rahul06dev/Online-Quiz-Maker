const express = require("express");
const pool = require("../config/db");

const router = express.Router();

router.post("/create", async (req, res) => {
    try {

        const { title, description, creator_id } = req.body;

        const result = await pool.query(
            `INSERT INTO quizzes(title, description, creator_id)
             VALUES($1,$2,$3)
             RETURNING *`,
            [title, description, creator_id]
        );

        res.json({
            message: "Quiz Created",
            quiz: result.rows[0]
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
});

router.post("/add-question", async (req, res) => {
    try {

        const {
            quiz_id,
            question_text
        } = req.body;

        const result = await pool.query(
            `INSERT INTO questions
            (quiz_id, question_text)
            VALUES($1,$2)
            RETURNING *`,
            [quiz_id, question_text]
        );

        res.json({
            message: "Question Added",
            question: result.rows[0]
        });

    } catch(err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }
});

router.post("/add-option", async (req, res) => {

    try {

        const {
            question_id,
            option_text,
            is_correct
        } = req.body;

        const result = await pool.query(
            `INSERT INTO options
            (question_id, option_text, is_correct)
            VALUES($1,$2,$3)
            RETURNING *`,
            [question_id, option_text, is_correct]
        );

        res.json({
            message: "Option Added",
            option: result.rows[0]
        });

    } catch(err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }

});

router.get("/", async (req, res) => {
    try {

        const result = await pool.query(
            "SELECT * FROM quizzes"
        );

        res.json(result.rows);

    } catch(err) {

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }
});

router.post("/submit", async (req, res) => {

    try {

        const {
            user_id,
            quiz_id,
            answers
        } = req.body;

        let score = 0;

        for(const answer of answers){

            const result = await pool.query(
                `SELECT * FROM options
                 WHERE id=$1 AND is_correct=true`,
                [answer.option_id]
            );

            if(result.rows.length > 0){
                score++;
            }
        }

        await pool.query(
            `INSERT INTO results
            (user_id, quiz_id, score)
            VALUES($1,$2,$3)`,
            [user_id, quiz_id, score]
        );

        res.json({
            message:"Quiz Submitted",
            score
        });

    } catch(err){

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }
});

router.get("/:id", async (req, res) => {
    try {

        const quizId = req.params.id;

        const quizResult = await pool.query(
            "SELECT * FROM quizzes WHERE id=$1",
            [quizId]
        );

        const questionsResult = await pool.query(
            "SELECT * FROM questions WHERE quiz_id=$1",
            [quizId]
        );

        const questions = [];

        for(const question of questionsResult.rows){

            const optionsResult = await pool.query(
                "SELECT id, option_text FROM options WHERE question_id=$1",
                [question.id]
            );

            questions.push({
                ...question,
                options: optionsResult.rows
            });
        }

        res.json({
            quiz: quizResult.rows[0],
            questions
        });

    } catch(err){

        console.error(err);

        res.status(500).json({
            error: err.message
        });
    }
});

module.exports = router;