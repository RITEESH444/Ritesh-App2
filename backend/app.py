
from flask import Flask, jsonify, request
from flask_cors import CORS
from flashcard import Flashcard
import json
import os
import tempfile

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
DATA_FILE = os.path.join(DATA_DIR, "flashcards.json")

os.makedirs(DATA_DIR, exist_ok=True)


def load_flashcards():
    if not os.path.exists(DATA_FILE):
        return []

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)
            return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        app.logger.exception("Could not read flashcards.json")
        return []


def save_flashcards(flashcards):
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=DATA_DIR,
            delete=False,
            suffix=".tmp"
        ) as file:
            json.dump(flashcards, file, indent=4, ensure_ascii=False)
            temp_path = file.name

        os.replace(temp_path, DATA_FILE)

    except OSError:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
        app.logger.exception("Could not save flashcards")
        raise


def error_response(message, status):
    return jsonify({
        "success": False,
        "message": message
    }), status


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "success": True,
        "message": "Smart Flashcard API is running!"
    })


@app.route("/api/flashcards", methods=["GET"])
def get_flashcards():
    return jsonify(load_flashcards())


@app.route("/api/flashcards", methods=["POST"])
def create_flashcard():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return error_response("Please provide valid JSON data.", 400)

    question = str(data.get("question") or "").strip()
    answer = str(data.get("answer") or "").strip()
    category = str(data.get("category") or "General").strip() or "General"

    if not question or not answer:
        return error_response("Question and answer are required.", 400)

    if len(question) > 500 or len(answer) > 2000:
        return error_response(
            "Question must be at most 500 characters and answer at most 2000 characters.",
            400
        )

    if len(category) > 50:
        return error_response("Category must be at most 50 characters.", 400)

    flashcards = load_flashcards()

    card = Flashcard(
        question=question,
        answer=answer,
        category=category
    )

    flashcards.append(card.to_dict())

    try:
        save_flashcards(flashcards)
    except OSError:
        return error_response("Unable to save flashcard. Please try again.", 500)

    return jsonify({
        "success": True,
        "message": "Flashcard created successfully!",
        "flashcard": card.to_dict()
    }), 201


@app.route("/api/flashcards/<card_id>", methods=["PUT"])
def update_flashcard(card_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return error_response("Please provide valid JSON data.", 400)

    question = str(data.get("question") or "").strip()
    answer = str(data.get("answer") or "").strip()
    category = str(data.get("category") or "General").strip() or "General"

    if not question or not answer:
        return error_response("Question and answer are required.", 400)

    if len(question) > 500 or len(answer) > 2000:
        return error_response(
            "Question must be at most 500 characters and answer at most 2000 characters.",
            400
        )

    if len(category) > 50:
        return error_response("Category must be at most 50 characters.", 400)

    flashcards = load_flashcards()

    for card in flashcards:
        if str(card.get("id")) == card_id:
            card["question"] = question
            card["answer"] = answer
            card["category"] = category

            try:
                save_flashcards(flashcards)
            except OSError:
                return error_response("Unable to update flashcard. Please try again.", 500)

            return jsonify({
                "success": True,
                "message": "Flashcard updated successfully!",
                "flashcard": card
            })

    return error_response("Flashcard not found.", 404)


@app.route("/api/flashcards/<card_id>/review", methods=["PATCH"])
def review_flashcard(card_id):
    flashcards = load_flashcards()

    for card in flashcards:
        if str(card.get("id")) == card_id:
            card["reviewed"] = True

            try:
                save_flashcards(flashcards)
            except OSError:
                return error_response("Unable to save review status.", 500)

            return jsonify({
                "success": True,
                "message": "Flashcard marked as reviewed.",
                "flashcard": card
            })

    return error_response("Flashcard not found.", 404)


@app.route("/api/flashcards/<card_id>", methods=["DELETE"])
def delete_flashcard(card_id):
    flashcards = load_flashcards()

    updated_cards = [
        card for card in flashcards
        if str(card.get("id")) != card_id
    ]

    if len(updated_cards) == len(flashcards):
        return error_response("Flashcard not found.", 404)

    try:
        save_flashcards(updated_cards)
    except OSError:
        return error_response("Unable to delete flashcard.", 500)

    return jsonify({
        "success": True,
        "message": "Flashcard deleted successfully!"
    })


@app.errorhandler(404)
def not_found(error):
    return error_response("API endpoint not found.", 404)


@app.errorhandler(500)
def internal_error(error):
    return error_response("An unexpected server error occurred.", 500)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
