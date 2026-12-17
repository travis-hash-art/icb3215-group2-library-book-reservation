
/* =========================================
   CAMPUS LIBRARY APPLICATION
   ICB 3215 - GROUP 2
========================================= */

// STORAGE KEY
const STORAGE_KEY = "campusLibraryReservations";

// Global book collection
let books = [];

// Get saved reservations from localStorage
function getReservations() {
    try {
        return JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || [];
    } catch (error) {
        console.error("Could not read reservations:", error);
        return [];
    }
}

// Save reservations to localStorage
function saveReservations(reservations) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(reservations)
    );
}

// Check if a book is reserved
function isReserved(bookId) {
    return getReservations().some(
        reservation => Number(reservation.bookId) === Number(bookId)
    );
}

// =========================================
// MOBILE NAVIGATION
// =========================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// =========================================
// LOAD BOOKS FROM JSON
// =========================================

async function loadBooks() {

    try {

        const response = await fetch("books.json");

        if (!response.ok) {
            throw new Error("Unable to load books.json");
        }

        books = await response.json();

        displayCategories();
        displayBooks(books);

    } catch (error) {

        console.error("Book loading error:", error);

        const bookList = document.getElementById("book-list");

        if (bookList) {
            bookList.textContent =
                "Unable to load books. Check the server and JSON file.";
        }
    }
}

// =========================================
// DISPLAY CATEGORIES
// =========================================

function displayCategories() {

    const categoryFilter =
        document.getElementById("category-filter");

    if (!categoryFilter) return;

    const categories = [
        ...new Set(books.map(book => book.category))
    ];

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// =========================================
// DISPLAY BOOKS USING DOM
// =========================================

function displayBooks(bookArray) {

    const bookList = document.getElementById("book-list");
    const bookCount = document.getElementById("book-count");

    if (!bookList) return;

    bookList.replaceChildren();

    if (bookCount) {
        bookCount.textContent = `${bookArray.length} books found`;
    }

    if (bookArray.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No books match your search.";

        bookList.appendChild(message);
        return;
    }

    bookArray.forEach(book => {

        const reserved = isReserved(book.id);

        const card = document.createElement("article");
        card.className = "book-card";

        const cover = document.createElement("div");
        cover.className = "book-cover";
        cover.textContent = "📖";

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.className = "book-author";
        author.textContent = `Author: ${book.author}`;

        const category = document.createElement("span");
        category.className = "book-category";
        category.textContent = book.category;

        const description = document.createElement("p");
        description.className = "book-description";
        description.textContent = book.description;

        const year = document.createElement("p");
        year.textContent = `Publication year: ${book.year}`;

        const status = document.createElement("p");
        status.className = reserved
            ? "status unavailable"
            : "status available";

        status.textContent = reserved
            ? "Currently Reserved"
            : "Available";

        const button = document.createElement("button");
        button.className = "btn";
        button.textContent = reserved
            ? "Unavailable"
            : "Reserve Book";

        button.disabled = reserved;

        if (!reserved) {
            button.addEventListener("click", () => {
                selectBook(book);
            });
        }

        card.append(
            cover,
            title,
            author,
            category,
            description,
            year,
            status,
            button
        );

        bookList.appendChild(card);
    });
}

// =========================================
// SEARCH AND FILTER
// =========================================

const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");

function filterBooks() {

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredBooks = books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            book.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayBooks(filteredBooks);
}

if (searchInput && categoryFilter) {

    searchInput.addEventListener("input", filterBooks);

    categoryFilter.addEventListener("change", filterBooks);
}

// =========================================
// SELECT A BOOK
// =========================================

function selectBook(book) {

    const bookId = document.getElementById("book-id");
    const selectedBook = document.getElementById("selected-book");

    const reservationSection =
        document.getElementById("reservation-section");

    if (!bookId || !selectedBook || !reservationSection) return;

    bookId.value = book.id;

    selectedBook.textContent =
        `You are reserving: ${book.title}`;

    reservationSection.scrollIntoView({
        behavior: "smooth"
    });
}

// =========================================
// RESERVATION FORM VALIDATION
// =========================================

const reservationForm =
    document.getElementById("reservation-form");

if (reservationForm) {

    reservationForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name =
            document.getElementById("student-name").value.trim();

        const email =
            document.getElementById("student-email").value.trim();

        const reg =
            document.getElementById("student-reg").value.trim();

        const bookId =
            Number(document.getElementById("book-id").value);

        const message =
            document.getElementById("form-message");

        const book = books.find(item => item.id === bookId);

        if (!name || !email || !reg || !bookId) {

            message.textContent =
                "Please complete all fields and select a book.";

            return;
        }

        if (name.length < 3 || reg.length < 3) {

            message.textContent =
                "Please enter valid student details.";

            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            message.textContent =
                "Please enter a valid email address.";

            return;
        }

        if (!book) {

            message.textContent =
                "The selected book could not be found.";

            return;
        }

        const reservations = getReservations();

        if (reservations.some(item =>
            Number(item.bookId) === bookId
        )) {

            message.textContent =
                "Sorry, this book has already been reserved.";

            return;
        }

        const reservation = {

            reservationId:
                "RES-" + Date.now(),

            bookId: book.id,

            bookTitle: book.title,

            studentName: name,

            studentEmail: email,

            registrationNumber: reg,

            reservationDate:
                new Date().toLocaleDateString()

        };

        reservations.push(reservation);

        saveReservations(reservations);

        message.textContent =
            "Reservation successful! Your book is reserved.";

        reservationForm.reset();

        document.getElementById("book-id").value = "";

        document.getElementById("selected-book").textContent =
            "Select another book from the catalogue.";

        displayBooks(
            getCurrentFilteredBooks()
        );
    });
}

// Retain the current search and category after booking
function getCurrentFilteredBooks() {

    if (!searchInput || !categoryFilter) {
        return books;
    }

    const term = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;

    return books.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(term) ||
            book.author.toLowerCase().includes(term);

        const matchesCategory =
            category === "all" ||
            book.category === category;

        return matchesSearch && matchesCategory;
    });
}

// =========================================
// DISPLAY SAVED RESERVATIONS
// =========================================

function displayReservations() {

    const reservationList =
        document.getElementById("reservation-list");

    if (!reservationList) return;

    const reservations = getReservations();

    reservationList.replaceChildren();

    if (reservations.length === 0) {

        const empty = document.createElement("p");

        empty.textContent =
            "You have no active reservations.";

        reservationList.appendChild(empty);
        return;
    }

    reservations.forEach(reservation => {

        const card = document.createElement("article");

        card.className = "reservation-card";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = reservation.bookTitle;

        const student = document.createElement("p");
        student.textContent =
            `Reserved by: ${reservation.studentName}`;

        const date = document.createElement("p");
        date.textContent =
            `Reservation date: ${reservation.reservationDate}`;

        const reference = document.createElement("p");
        reference.textContent =
            `Reference: ${reservation.reservationId}`;

        details.append(title, student, date, reference);

        const cancelButton = document.createElement("button");

        cancelButton.className = "btn btn-danger";
        cancelButton.textContent = "Cancel Reservation";

        cancelButton.addEventListener("click", () => {

            cancelReservation(reservation.reservationId);

        });

        card.append(details, cancelButton);

        reservationList.appendChild(card);
    });
}

// =========================================
// CANCEL RESERVATION
// =========================================

function cancelReservation(reservationId) {

    const confirmed = confirm(
        "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    const updatedReservations = getReservations().filter(
        item => item.reservationId !== reservationId
    );

    saveReservations(updatedReservations);

    displayReservations();

    displayBooks(getCurrentFilteredBooks());
}

// =========================================
// CONTACT FORM VALIDATION
// =========================================

const contactForm =
    document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name =
            document.getElementById("contact-name").value.trim();

        const email =
            document.getElementById("contact-email").value.trim();

        const message =
            document.getElementById("contact-message").value.trim();

        const feedback =
            document.getElementById("contact-feedback");

        if (name.length < 3) {

            feedback.textContent =
                "Please enter your full name.";

            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            feedback.textContent =
                "Please enter a valid email address.";

            return;
        }

        if (message.length < 10) {

            feedback.textContent =
                "Your message must contain at least 10 characters.";

            return;
        }

        feedback.textContent =
            "Your form is valid. This demonstration does not send messages to a server.";

        contactForm.reset();
    });
}

// =========================================
// START APPLICATION
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("book-list")) {
        loadBooks();
    }

    if (document.getElementById("reservation-list")) {
        displayReservations();
    }

});
