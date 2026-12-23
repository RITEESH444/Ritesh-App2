
const API_URL = "http://127.0.0.1:5000/api";

let flashcards = [];
let studyCards = [];
let currentStudyIndex = 0;
let showingAnswer = false;
let editingCardId = null;

const $ = (id) => document.getElementById(id);

function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2800);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function navigateTo(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });

    document.querySelectorAll(".nav-item[data-page]").forEach(item => {
        item.classList.toggle("active", item.dataset.page === pageId);
    });

    $("pageBreadcrumb").textContent =
        document.querySelector(`.nav-item[data-page="${pageId}"] span`)?.textContent
        || "Dashboard";

    $("sidebar").classList.remove("open");

    if (pageId === "dashboard") renderDashboard();
    if (pageId === "flashcards") renderFlashcards();
    if (pageId === "study") prepareStudyMode();
    if (pageId === "progress") renderProgress();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item[data-page]").forEach(button => {
    button.addEventListener("click", () => navigateTo(button.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => navigateTo(button.dataset.goto));
});

$("menuToggle").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

$("currentDate").textContent = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
}).format(new Date());

// API

async function fetchFlashcards() {
    try {
        const response = await fetch(`${API_URL}/flashcards`);

        if (!response.ok) throw new Error("Unable to load flashcards.");

        flashcards = await response.json();

        renderDashboard();
        renderFlashcards();
        renderProgress();
    } catch (error) {
        console.error(error);
        showToast("Unable to connect to backend. Start the Flask server.");
    }
}

async function createFlashcard(question, answer, category) {
    try {
        const response = await fetch(`${API_URL}/flashcards`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question, answer, category })
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        flashcards.push(result.flashcard);

        renderDashboard();
        renderFlashcards();
        renderProgress();

        showToast("Flashcard created successfully!");
        navigateTo("flashcards");
    } catch (error) {
        console.error(error);
        showToast(error.message || "Unable to save flashcard.");
    }
}

// EDIT FLASHCARD

function editFlashcard(id) {
    const card = flashcards.find(item => item.id === id);

    if (!card) {
        showToast("Flashcard not found.");
        return;
    }

    editingCardId = id;

    $("question").value = card.question;
    $("answer").value = card.answer;
    $("category").value = card.category || "General";

    updatePreview();

    const submitButton = $("flashcardForm").querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.innerHTML =
            '<i class="fa-solid fa-floppy-disk"></i> Update Flashcard';
    }

    navigateTo("create");
    showToast("Edit your flashcard and save changes.");
}

async function updateFlashcard(id, question, answer, category) {
    try {
        const response = await fetch(
            `${API_URL}/flashcards/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question, answer, category })
            }
        );

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        const index = flashcards.findIndex(card => card.id === id);

        if (index !== -1) {
            flashcards[index] = result.flashcard;
        }

        renderDashboard();
        renderFlashcards();
        renderProgress();

        showToast("Flashcard updated successfully!");

        resetFlashcardForm();
        navigateTo("flashcards");

    } catch (error) {
        console.error(error);
        showToast(error.message || "Unable to update flashcard.");
    }
}

function resetFlashcardForm() {
    editingCardId = null;
    $("flashcardForm").reset();

    const submitButton = $("flashcardForm").querySelector(
        'button[type="submit"]'
    );

    if (submitButton) {
        submitButton.innerHTML =
            '<i class="fa-solid fa-plus"></i> Create Flashcard';
    }

    updatePreview();
}

// DELETE FLASHCARD

async function deleteFlashcard(id) {
    if (!confirm("Are you sure you want to delete this flashcard?")) return;

    try {
        const response = await fetch(
            `${API_URL}/flashcards/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        flashcards = flashcards.filter(card => card.id !== id);

        renderDashboard();
        renderFlashcards();
        renderProgress();

        showToast("Flashcard deleted.");
    } catch (error) {
        console.error(error);
        showToast(error.message || "Unable to delete flashcard.");
    }
}

// DASHBOARD

function renderDashboard() {
    const categories = new Set(
        flashcards.map(card => card.category || "General")
    );

    const reviewed = flashcards.filter(card => card.reviewed).length;

    const percentage = flashcards.length
        ? Math.round((reviewed / flashcards.length) * 100)
        : 0;

    $("totalCards").textContent = flashcards.length;
    $("totalCategories").textContent = categories.size;
    $("reviewedCards").textContent = reviewed;
    $("studyPercentage").textContent = `${percentage}%`;

    const recent = [...flashcards].reverse().slice(0, 4);

    $("recentCards").innerHTML = recent.length
        ? recent.map(card => `
            <div class="recent-item">
                <div class="recent-item-icon">
                    <i class="fa-solid fa-clone"></i>
                </div>
                <div class="recent-item-info">
                    <strong>${escapeHTML(card.question)}</strong>
                    <span>${escapeHTML(card.category || "General")}</span>
                </div>
            </div>
        `).join("")
        : `
            <div class="empty-state">
                <i class="fa-regular fa-folder-open"></i>
                <h3>No flashcards yet</h3>
                <p>Create your first flashcard to get started.</p>
            </div>
        `;
}

// FLASHCARDS

function renderFlashcards() {
    const search = $("searchInput").value.toLowerCase();
    const selectedCategory = $("categoryFilter").value;

    const categories = [...new Set(
        flashcards.map(card => card.category || "General")
    )];

    $("categoryFilter").innerHTML = `
        <option value="all">All Categories</option>
        ${categories.map(category => `
            <option value="${escapeHTML(category)}">
                ${escapeHTML(category)}
            </option>
        `).join("")}
    `;

    if (selectedCategory !== "all" && categories.includes(selectedCategory)) {
        $("categoryFilter").value = selectedCategory;
    }

    const category = $("categoryFilter").value;

    const filtered = flashcards.filter(card => {
        const matchesSearch =
            card.question.toLowerCase().includes(search) ||
            card.answer.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" || card.category === category;

        return matchesSearch && matchesCategory;
    });

    $("flashcardGrid").innerHTML = filtered.length
        ? filtered.map(card => `
            <article class="flashcard-item">
                <span class="card-category">
                    ${escapeHTML(card.category || "General")}
                </span>

                <h3>${escapeHTML(card.question)}</h3>

                <div class="flashcard-item-footer">
                    <span>${card.reviewed ? "Reviewed" : "Not reviewed"}</span>

                    <div class="card-actions">
                        <button class="edit-btn"
                            data-edit="${escapeHTML(card.id)}"
                            aria-label="Edit flashcard"
                            title="Edit flashcard">
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button class="delete-btn"
                            data-delete="${escapeHTML(card.id)}"
                            aria-label="Delete flashcard">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </article>
        `).join("")
        : `
            <div class="empty-state">
                <i class="fa-solid fa-magnifying-glass"></i>
                <h3>No matching flashcards</h3>
                <p>Try another search or create a new card.</p>
            </div>
        `;

    document.querySelectorAll("[data-delete]").forEach(button => {
        button.addEventListener("click", () => {
            deleteFlashcard(button.dataset.delete);
        });
    });

    document.querySelectorAll("[data-edit]").forEach(button => {
        button.addEventListener("click", () => {
            editFlashcard(button.dataset.edit);
        });
    });
}

$("searchInput").addEventListener("input", renderFlashcards);
$("categoryFilter").addEventListener("change", renderFlashcards);

// CREATE AND UPDATE FORM

$("flashcardForm").addEventListener("submit", async event => {
    event.preventDefault();

    const question = $("question").value.trim();
    const answer = $("answer").value.trim();
    const category = $("category").value.trim() || "General";

    if (!question || !answer) {
        showToast("Please enter both a question and answer.");
        return;
    }

    if (question.length > 500 || answer.length > 2000) {
        showToast("Question or answer exceeds the allowed length.");
        return;
    }

    if (category.length > 50) {
        showToast("Category must be at most 50 characters.");
        return;
    }

    if (editingCardId) {
        await updateFlashcard(
            editingCardId,
            question,
            answer,
            category
        );
    } else {
        await createFlashcard(question, answer, category);
        resetFlashcardForm();
    }
});

function updatePreview() {
    $("previewQuestion").textContent =
        $("question").value.trim() || "Your question will appear here...";

    $("previewAnswer").textContent =
        $("answer").value.trim() || "Your answer will appear here...";

    $("previewCategory").textContent =
        $("category").value.trim() || "General";
}

["question", "answer", "category"].forEach(id => {
    $(id).addEventListener("input", updatePreview);
});

$("flashcardForm").addEventListener("reset", () => {
    setTimeout(() => {
        editingCardId = null;

        const submitButton = $("flashcardForm").querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.innerHTML =
                '<i class="fa-solid fa-plus"></i> Create Flashcard';
        }

        updatePreview();
    }, 0);
});

// STUDY MODE

function prepareStudyMode() {
    studyCards = [...flashcards];
    currentStudyIndex = 0;
    showingAnswer = false;
    renderStudyCard();
}

function renderStudyCard() {
    const total = studyCards.length;

    if (!total) {
        $("studyCounter").textContent = "Card 0 of 0";
        $("studyCategory").textContent = "General";
        $("studyLabel").textContent = "QUESTION";
        $("studyText").textContent = "Create flashcards to begin studying.";
        $("revealAnswer").style.display = "none";
        $("studyProgressBar").style.width = "0%";
        $("previousCard").disabled = true;
        $("nextCard").disabled = true;
        return;
    }

    const card = studyCards[currentStudyIndex];

    $("studyCounter").textContent =
        `Card ${currentStudyIndex + 1} of ${total}`;

    $("studyCategory").textContent = card.category || "General";
    $("studyLabel").textContent = showingAnswer ? "ANSWER" : "QUESTION";
    $("studyText").textContent = showingAnswer ? card.answer : card.question;

    $("revealAnswer").style.display =
        showingAnswer ? "none" : "inline-flex";

    $("studyProgressBar").style.width =
        `${((currentStudyIndex + 1) / total) * 100}%`;

    $("previousCard").disabled = currentStudyIndex === 0;
    $("nextCard").disabled = currentStudyIndex === total - 1;
}

$("revealAnswer").addEventListener("click", async () => {
    if (!studyCards.length || showingAnswer) return;

    showingAnswer = true;
    const card = studyCards[currentStudyIndex];

    if (!card.reviewed) {
        try {
            const response = await fetch(
                `${API_URL}/flashcards/${encodeURIComponent(card.id)}/review`,
                { method: "PATCH" }
            );

            if (!response.ok) {
                throw new Error("Could not save review status.");
            }

            const result = await response.json();
            Object.assign(card, result.flashcard || {});

            const mainCard = flashcards.find(item => item.id === card.id);

            if (mainCard) {
                Object.assign(mainCard, result.flashcard || {});
            }

            renderDashboard();
            renderProgress();

        } catch (error) {
            console.error(error);
            showToast("Could not save review status.");
        }
    }

    renderStudyCard();
});

$("previousCard").addEventListener("click", () => {
    if (currentStudyIndex > 0) {
        currentStudyIndex--;
        showingAnswer = false;
        renderStudyCard();
    }
});

$("nextCard").addEventListener("click", () => {
    if (currentStudyIndex < studyCards.length - 1) {
        currentStudyIndex++;
        showingAnswer = false;
        renderStudyCard();
    }
});

$("shuffleCards").addEventListener("click", () => {
    for (let i = studyCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [studyCards[i], studyCards[j]] = [studyCards[j], studyCards[i]];
    }

    currentStudyIndex = 0;
    showingAnswer = false;
    renderStudyCard();

    showToast("Flashcards shuffled!");
});

// PROGRESS

function renderProgress() {
    const total = flashcards.length;
    const reviewed = flashcards.filter(card => card.reviewed).length;
    const remaining = total - reviewed;

    const categories = new Set(
        flashcards.map(card => card.category || "General")
    );

    const percentage = total
        ? Math.round((reviewed / total) * 100)
        : 0;

    $("progressTotal").textContent = total;
    $("progressReviewed").textContent = reviewed;
    $("progressRemaining").textContent = remaining;
    $("progressCategories").textContent = categories.size;
    $("progressPercent").textContent = `${percentage}%`;
    $("largeProgressBar").style.width = `${percentage}%`;
}

// EXPORT

$("exportBtn").addEventListener("click", () => {
    const data = JSON.stringify(flashcards, null, 4);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "flashmind-flashcards.json";
    link.click();

    URL.revokeObjectURL(url);
    showToast("Flashcards exported successfully!");
});

// INITIALIZE

fetchFlashcards();
