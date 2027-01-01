
import uuid
from datetime import datetime


class Flashcard:
    def __init__(self, question, answer, category="General"):
        self.id = str(uuid.uuid4())
        self.question = question
        self.answer = answer
        self.category = category
        self.created_at = datetime.now().isoformat(timespec="seconds")
        self.reviewed = False

    def to_dict(self):
        return {
            "id": self.id,
            "question": self.question,
            "answer": self.answer,
            "category": self.category,
            "created_at": self.created_at,
            "reviewed": self.reviewed
        }
