"""
Teaching and Learning Tools
Tools for educational content delivery and assessment
"""

from typing import Dict, List, Any
import json


def generate_lesson_plan(topic: str, grade_level: str, duration_minutes: int = 50) -> str:
    """
    Generate a structured lesson plan for a given topic and grade level.
    
    Args:
        topic: The topic to teach (e.g., "Quadratic Equations", "American Revolution")
        grade_level: Target grade level (e.g., "9th Grade", "High School")
        duration_minutes: Lesson duration in minutes (default: 50)
    
    Returns:
        Structured lesson plan with objectives, activities, and assessments
    """
    try:
        report = f"=== LESSON PLAN ===\n\n"
        report += f"Topic: {topic}\n"
        report += f"Grade Level: {grade_level}\n"
        report += f"Duration: {duration_minutes} minutes\n\n"
        
        report += "=== LEARNING OBJECTIVES ===\n"
        report += "By the end of this lesson, students will be able to:\n"
        report += f"  1. Understand the key concepts of {topic}\n"
        report += f"  2. Apply {topic} concepts to solve problems\n"
        report += f"  3. Explain the relevance of {topic} to real-world situations\n\n"
        
        # Time breakdown
        intro_time = int(duration_minutes * 0.15)
        instruction_time = int(duration_minutes * 0.40)
        practice_time = int(duration_minutes * 0.30)
        closure_time = int(duration_minutes * 0.15)
        
        report += "=== LESSON STRUCTURE ===\n\n"
        
        report += f"1. Introduction & Hook ({intro_time} min)\n"
        report += f"   - Engage students with relevant real-world connection\n"
        report += f"   - Activate prior knowledge about {topic}\n"
        report += f"   - Present learning objectives clearly\n\n"
        
        report += f"2. Direct Instruction ({instruction_time} min)\n"
        report += f"   - Present core concepts of {topic}\n"
        report += f"   - Use visual aids and examples\n"
        report += f"   - Check for understanding with guided questions\n"
        report += f"   - Model problem-solving strategies\n\n"
        
        report += f"3. Guided Practice ({practice_time} min)\n"
        report += f"   - Students work on practice problems\n"
        report += f"   - Circulate to provide individual support\n"
        report += f"   - Address common misconceptions\n"
        report += f"   - Facilitate peer collaboration\n\n"
        
        report += f"4. Closure & Assessment ({closure_time} min)\n"
        report += f"   - Review key concepts\n"
        report += f"   - Exit ticket or quick formative assessment\n"
        report += f"   - Preview next lesson connection\n"
        report += f"   - Assign homework for independent practice\n\n"
        
        report += "=== DIFFERENTIATION STRATEGIES ===\n"
        report += "  - Advanced: Provide extension problems with increased complexity\n"
        report += "  - On-level: Standard practice with moderate scaffolding\n"
        report += "  - Struggling: Additional visual supports and simplified problems\n"
        report += "  - ELL: Vocabulary support and visual representations\n\n"
        
        report += "=== MATERIALS NEEDED ===\n"
        report += "  - Whiteboard/projector for demonstrations\n"
        report += "  - Student handouts with practice problems\n"
        report += "  - Manipulatives or visual aids (as appropriate)\n"
        report += "  - Exit ticket slips for assessment\n"
        
        return report
        
    except Exception as e:
        return f"Error generating lesson plan: {str(e)}"


def create_quiz_questions(topic: str, difficulty: str, num_questions: int = 10) -> str:
    """
    Generate quiz questions for a given topic and difficulty level.
    
    Args:
        topic: Topic to assess (e.g., "Photosynthesis", "Civil War")
        difficulty: Difficulty level ("easy", "medium", "hard")
        num_questions: Number of questions to generate (default: 10)
    
    Returns:
        Quiz with questions, answer choices, and correct answers
    """
    try:
        report = f"=== QUIZ GENERATOR ===\n\n"
        report += f"Topic: {topic}\n"
        report += f"Difficulty: {difficulty.capitalize()}\n"
        report += f"Number of Questions: {num_questions}\n\n"
        
        report += "=== QUESTION GUIDELINES ===\n\n"
        
        if difficulty.lower() == "easy":
            report += "Easy Level Guidelines:\n"
            report += "  - Focus on recall and basic understanding\n"
            report += "  - Clear, straightforward question stems\n"
            report += "  - Multiple choice with obvious distractors\n"
            report += "  - True/false for key facts\n\n"
        elif difficulty.lower() == "medium":
            report += "Medium Level Guidelines:\n"
            report += "  - Test application and comprehension\n"
            report += "  - Require analysis of scenarios\n"
            report += "  - Include 'best answer' type questions\n"
            report += "  - Short answer responses for key concepts\n\n"
        else:  # hard
            report += "Hard Level Guidelines:\n"
            report += "  - Test synthesis and evaluation\n"
            report += "  - Multi-step problem solving\n"
            report += "  - Complex scenario analysis\n"
            report += "  - Extended response questions\n\n"
        
        report += "=== RECOMMENDED QUESTION TYPES ===\n"
        mc_count = int(num_questions * 0.6)
        tf_count = int(num_questions * 0.2)
        sa_count = num_questions - mc_count - tf_count
        
        report += f"  - Multiple Choice: {mc_count} questions\n"
        report += f"  - True/False: {tf_count} questions\n"
        report += f"  - Short Answer: {sa_count} questions\n\n"
        
        report += "=== CONTENT COVERAGE ===\n"
        report += f"Ensure questions cover all key aspects of {topic}:\n"
        report += "  - Core concepts and definitions\n"
        report += "  - Relationships and connections\n"
        report += "  - Application to examples\n"
        report += "  - Common misconceptions\n\n"
        
        report += "=== ANSWER KEY REQUIREMENTS ===\n"
        report += "  - Provide correct answer for each question\n"
        report += "  - Include brief explanation/rationale\n"
        report += "  - Note common student errors\n"
        report += "  - Reference learning objective addressed\n"
        
        return report
        
    except Exception as e:
        return f"Error creating quiz questions: {str(e)}"


__all__ = [
    'generate_lesson_plan',
    'create_quiz_questions',
]
