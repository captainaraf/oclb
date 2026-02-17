"use client";
import { useState } from "react";
import { Problem } from "@/data/curriculum";

export default function ProblemBlock({ problem, index }: { problem: Problem; index: number }) {
    const [showAnswer, setShowAnswer] = useState(false);

    return (
        <div className="problem-card">
            <div className="problem-header">
                <span style={{ fontWeight: 600, fontSize: 14, color: "#54595d" }}>
                    Problem {index + 1}
                </span>
                <span className={`problem-badge ${problem.difficulty.toLowerCase()}`}>
                    {problem.difficulty}
                </span>
            </div>
            <div className="problem-question">{problem.question}</div>
            <button
                className="problem-toggle"
                onClick={() => setShowAnswer(!showAnswer)}
            >
                {showAnswer ? "▲ Hide Answer" : "▼ Show Answer"}
            </button>
            {showAnswer && (
                <div className="problem-answer">{problem.answer}</div>
            )}
        </div>
    );
}
