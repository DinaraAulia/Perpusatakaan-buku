const books = [];
const RENDER_EVENT = "render-book";
const SAVED_EVENT = "saved-book";
const STORAGE_KEY = "BOOKSHELF_APPS";

function generateId() {
  return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}

function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function isStorageExist() {
  if (typeof Storage === undefined) {
    alert("Browser kamu tidak mendukung local storage");
    return false;
  }
  return true;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}

function makeBookElement(bookObject) {
  const { id, title, author, year, isComplete } = bookObject;

  const bookContainer = document.createElement("div");
  bookContainer.setAttribute("data-bookid", id);
  bookContainer.setAttribute("data-testid", "bookItem");

  const bookTitle = document.createElement("h3");
  bookTitle.setAttribute("data-testid", "bookItemTitle");
  bookTitle.innerText = title;

  const bookAuthor = document.createElement("p");
  bookAuthor.setAttribute("data-testid", "bookItemAuthor");
  bookAuthor.innerText = `Penulis: ${author}`;

  const bookYear = document.createElement("p");
  bookYear.setAttribute("data-testid", "bookItemYear");
  bookYear.innerText = `Tahun: ${year}`;

  const actionContainer = document.createElement("div");

  const toggleButton = document.createElement("button");
  toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");
  toggleButton.innerHTML = isComplete ? '<i class="fas fa-undo"></i> Belum selesai' : '<i class="fas fa-check"></i> Selesai';
  toggleButton.addEventListener("click", function () {
    toggleBookStatus(id);
    Swal.fire("Berhasil!", "Status buku berhasil diperbarui.", "success");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
  deleteButton.innerHTML = '<i class="fas fa-trash"></i> Hapus';
  deleteButton.addEventListener("click", function () {
    removeBook(id);
  });

  const editButton = document.createElement("button");
  editButton.setAttribute("data-testid", "bookItemEditButton");
  editButton.innerHTML = '<i class="fas fa-edit"></i> Edit';
  editButton.addEventListener("click", function () {
    editBook(id);
  });

  actionContainer.append(toggleButton, deleteButton, editButton);
  bookContainer.append(bookTitle, bookAuthor, bookYear, actionContainer);

  return bookContainer;
}

function addBook() {
  const title = document.getElementById("bookFormTitle").value;
  const author = document.getElementById("bookFormAuthor").value;
  const year = parseInt(document.getElementById("bookFormYear").value);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const generatedID = generateId();
  const bookObject = generateBookObject(generatedID, title, author, year, isComplete);
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();

  Swal.fire("Berhasil!", "Buku berhasil ditambahkan.", "success");
}

function toggleBookStatus(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;

  bookTarget.isComplete = !bookTarget.isComplete;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function removeBook(bookId) {
  const bookTargetIndex = findBookIndex(bookId);
  if (bookTargetIndex === -1) return;

  const book = books[bookTargetIndex];
  Swal.fire({
    title: "Yakin?",
    text: `Buku "${book.title}" akan dihapus.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Ya, hapus!",
    cancelButtonText: "Batal",
  }).then((result) => {
    if (result.isConfirmed) {
      books.splice(bookTargetIndex, 1);
      document.dispatchEvent(new Event(RENDER_EVENT));
      saveData();
      Swal.fire("Dihapus!", "Buku berhasil dihapus.", "success");
    }
  });
}

function editBook(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;

  Swal.fire({
    title: "Edit Buku",
    html: `
      <input id="editTitle" class="swal2-input" value="${bookTarget.title}" placeholder="Judul"/>
      <input id="editAuthor" class="swal2-input" value="${bookTarget.author}" placeholder="Penulis"/>
      <input id="editYear" type="number" class="swal2-input" value="${bookTarget.year}" placeholder="Tahun"/>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Simpan",
    cancelButtonText: "Batal",
    preConfirm: () => {
      const newTitle = document.getElementById("editTitle").value;
      const newAuthor = document.getElementById("editAuthor").value;
      const newYear = document.getElementById("editYear").value;

      if (!newTitle || !newAuthor || !newYear) {
        Swal.showValidationMessage("Semua field harus diisi!");
        return false;
      }
      return { newTitle, newAuthor, newYear };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      bookTarget.title = result.value.newTitle;
      bookTarget.author = result.value.newAuthor;
      bookTarget.year = parseInt(result.value.newYear);
      document.dispatchEvent(new Event(RENDER_EVENT));
      saveData();
      Swal.fire("Berhasil!", "Data buku berhasil diperbarui.", "success");
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const submitForm = document.getElementById("bookForm");
  submitForm.addEventListener("submit", function (event) {
    event.preventDefault();
    addBook();
    submitForm.reset();
  });

  const searchForm = document.getElementById("searchBook");
  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const searchValue = document.getElementById("searchBookTitle").value.toLowerCase();

    document.dispatchEvent(new CustomEvent(RENDER_EVENT, { detail: { filter: searchValue } }));
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

document.addEventListener(SAVED_EVENT, () => {
  console.log("Data berhasil disimpan.");
});

document.addEventListener(RENDER_EVENT, function (event) {
  const incompleteBookList = document.getElementById("incompleteBookList");
  const completeBookList = document.getElementById("completeBookList");

  incompleteBookList.innerHTML = "";
  completeBookList.innerHTML = "";

  const filter = event.detail?.filter || "";

  for (const bookItem of books) {
    if (bookItem.title.toLowerCase().includes(filter)) {
      const bookElement = makeBookElement(bookItem);
      if (bookItem.isComplete) {
        completeBookList.append(bookElement);
      } else {
        incompleteBookList.append(bookElement);
      }
    }
  }
});
