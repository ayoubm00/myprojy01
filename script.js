// بيانات التطبيق
let books = JSON.parse(localStorage.getItem('libraryBooks')) || [];
let students = JSON.parse(localStorage.getItem('libraryStudents')) || [];
let borrowings = JSON.parse(localStorage.getItem('libraryBorrowings')) || [];
let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// عناصر DOM
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');
const addBookForm = document.getElementById('addBookForm');
const addStudentForm = document.getElementById('addStudentForm');
const borrowBookForm = document.getElementById('borrowBookForm');

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    updateUI();
    renderBooksTable();
    renderStudentsTable();
    renderBorrowedBooksTable();
    updateDashboard();
    populateSelects();
    
    // تعيين تاريخ اليوم كتاريخ افتراضي للاستعارة
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('borrowDate').value = today;
    
    // تعيين تاريخ بعد أسبوع كتاريخ إرجاع افتراضي
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    document.getElementById('returnDate').value = nextWeek.toISOString().split('T')[0];
});

// تحديث واجهة المستخدم بناءً على حالة تسجيل الدخول
function updateUI() {
    if (isLoggedIn) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
        showPage('home');
    } else {
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
        showPage('login');
    }
}

// عرض صفحة محددة وإخفاء الآخرين
function showPage(pageId) {
    if (!isLoggedIn && pageId !== 'login') {
        showPage('login');
        return;
    }
    
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active-page');
    });
    
    document.getElementById(pageId).classList.add('active-page');






    
    // إدارة كلاس body بناءً على الصفحة الحالية
    if (pageId === 'login') {
        document.body.classList.add('login-page');
    } else {
        document.body.classList.remove('login-page');
    }


// تحديث واجهة المستخدم بناءً على حالة تسجيل الدخول
function updateUI() {
    if (isLoggedIn) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
        document.body.classList.remove('login-page');
        showPage('home');
    } else {
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
        document.body.classList.add('login-page');
        showPage('login');
    }
}










}

// تسجيل الدخول
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // في تطبيق حقيقي، سيتم التحقق من بيانات المستخدم مع قاعدة البيانات
    // هنا نستخدم بيانات افتراضية للتجربة
    if (username === 'admin' && password === 'admin123') {
        isLoggedIn = true;
        currentUser = { username: 'admin', name: 'مدير النظام' };
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUI();
        loginMessage.textContent = '';
    } else {
        loginMessage.textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
    }
});

// تسجيل الخروج
function logout() {
    isLoggedIn = false;
    currentUser = null;
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.setItem('currentUser', null);
    updateUI();
}

// إضافة كتاب جديد
addBookForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const category = document.getElementById('bookCategory').value;
    const isbn = document.getElementById('bookIsbn').value;
    const quantity = parseInt(document.getElementById('bookQuantity').value);
    
    const newBook = {
        id: generateId(),
        title,
        author,
        category,
        isbn,
        quantity,
        addedDate: new Date().toISOString().split('T')[0]
    };
    
    books.push(newBook);
    saveData();
    renderBooksTable();
    updateDashboard();
    populateSelects();
    
    // إعادة تعيين النموذج
    addBookForm.reset();
    document.getElementById('bookQuantity').value = 1;
    
    alert('تم إضافة الكتاب بنجاح!');
});

// إضافة طالب جديد
addStudentForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value;
    const studentId = document.getElementById('studentId').value;
    const major = document.getElementById('studentMajor').value;
    const phone = document.getElementById('studentPhone').value;
    const email = document.getElementById('studentEmail').value;
    
    const newStudent = {
        id: generateId(),
        name,
        studentId,
        major,
        phone,
        email
    };
    
    students.push(newStudent);
    saveData();
    renderStudentsTable();
    updateDashboard();
    populateSelects();
    
    // إعادة تعيين النموذج
    addStudentForm.reset();
    
    alert('تم إضافة الطالب بنجاح!');
});

// استعارة كتاب
borrowBookForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('borrowStudent').value;
    const bookId = document.getElementById('borrowBook').value;
    const borrowDate = document.getElementById('borrowDate').value;
    const returnDate = document.getElementById('returnDate').value;
    
    // التحقق من توفر الكتاب
    const book = books.find(b => b.id === bookId);
    if (!book || book.quantity <= 0) {
        alert('هذا الكتاب غير متوفر للاستعارة حالياً');
        return;
    }
    
    const newBorrowing = {
        id: generateId(),
        studentId,
        bookId,
        borrowDate,
        returnDate,
        status: 'مستعار',
        actualReturnDate: null
    };
    
    // تقليل كمية الكتاب
    book.quantity -= 1;
    
    borrowings.push(newBorrowing);
    saveData();
    renderBorrowedBooksTable();
    updateDashboard();
    populateSelects();
    
    // إعادة تعيين النموذج
    borrowBookForm.reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('borrowDate').value = today;
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    document.getElementById('returnDate').value = nextWeek.toISOString().split('T')[0];
    
    alert('تم تسجيل الاستعارة بنجاح!');
});

// عرض جدول الكتب
function renderBooksTable() {
    const tbody = document.querySelector('#booksTable tbody');
    tbody.innerHTML = '';
    
    books.forEach(book => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.quantity}</td>
            <td class="actions">
                <button class="action-btn edit-btn" onclick="editBook('${book.id}')">تعديل</button>
                <button class="action-btn delete-btn" onclick="deleteBook('${book.id}')">حذف</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// عرض جدول الطلاب
function renderStudentsTable() {
    const tbody = document.querySelector('#studentsTable tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.name}</td>
            <td>${student.studentId}</td>
            <td>${student.major}</td>
            <td>${student.phone}</td>
            <td class="actions">
                <button class="action-btn edit-btn" onclick="editStudent('${student.id}')">تعديل</button>
                <button class="action-btn delete-btn" onclick="deleteStudent('${student.id}')">حذف</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// عرض جدول الكتب المستعارة
function renderBorrowedBooksTable() {
    const tbody = document.querySelector('#borrowedBooksTable tbody');
    tbody.innerHTML = '';
    
    const currentBorrowings = borrowings.filter(b => b.status === 'مستعار');
    
    currentBorrowings.forEach(borrowing => {
        const student = students.find(s => s.id === borrowing.studentId);
        const book = books.find(b => b.id === borrowing.bookId);
        
        if (student && book) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${student.name}</td>
                <td>${book.title}</td>
                <td>${borrowing.borrowDate}</td>
                <td>${borrowing.returnDate}</td>
                <td class="actions">
                    <button class="action-btn" onclick="returnBook('${borrowing.id}')">إرجاع</button>
                </td>
            `;
            tbody.appendChild(tr);
        }
    });
}

// تحديث لوحة التحكم
function updateDashboard() {
    document.getElementById('totalBooks').textContent = books.length;
    document.getElementById('totalStudents').textContent = students.length;
    
    const borrowedCount = borrowings.filter(b => b.status === 'مستعار').length;
    document.getElementById('borrowedBooks').textContent = borrowedCount;
    
    // حساب الكتب المتأخرة (بافتراض أن التاريخ الحالي بعد تاريخ الإرجاع)
    const today = new Date();
    const overdueCount = borrowings.filter(b => {
        if (b.status !== 'مستعار') return false;
        const returnDate = new Date(b.returnDate);
        return returnDate < today;
    }).length;
    
    document.getElementById('overdueBooks').textContent = overdueCount;
    
    // تحديث جدول أحدث الكتب
    const recentBooksTbody = document.querySelector('#recentBooksTable tbody');
    recentBooksTbody.innerHTML = '';
    
    const sortedBooks = [...books].sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
    const recentBooks = sortedBooks.slice(0, 5);
    
    recentBooks.forEach(book => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.addedDate}</td>
        `;
        recentBooksTbody.appendChild(tr);
    });
}

// تعبئة القوائم المنسدلة
function populateSelects() {
    const studentSelect = document.getElementById('borrowStudent');
    const bookSelect = document.getElementById('borrowBook');
    
    // تعبئة قائمة الطلاب
    studentSelect.innerHTML = '<option value="">اختر الطالب</option>';
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = student.name;
        studentSelect.appendChild(option);
    });
    
    // تعبئة قائمة الكتب المتاحة فقط
    bookSelect.innerHTML = '<option value="">اختر الكتاب</option>';
    books.forEach(book => {
        if (book.quantity > 0) {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.title} - ${book.author}`;
            bookSelect.appendChild(option);
        }
    });
}

// إرجاع كتاب
function returnBook(borrowingId) {
    const borrowing = borrowings.find(b => b.id === borrowingId);
    if (borrowing) {
        borrowing.status = 'تم الإرجاع';
        borrowing.actualReturnDate = new Date().toISOString().split('T')[0];
        
        // زيادة كمية الكتاب
        const book = books.find(b => b.id === borrowing.bookId);
        if (book) {
            book.quantity += 1;
        }
        
        saveData();
        renderBorrowedBooksTable();
        updateDashboard();
        populateSelects();
        
        alert('تم تسجيل إرجاع الكتاب بنجاح!');
    }
}

// حذف كتاب
function deleteBook(bookId) {
    if (confirm('هل أنت متأكد من حذف هذا الكتاب؟')) {
        books = books.filter(book => book.id !== bookId);
        saveData();
        renderBooksTable();
        updateDashboard();
        populateSelects();
    }
}

// حذف طالب
function deleteStudent(studentId) {
    if (confirm('هل أنت متأكد من حذف هذا الطالب؟')) {
        students = students.filter(student => student.id !== studentId);
        saveData();
        renderStudentsTable();
        updateDashboard();
        populateSelects();
    }
}

// توليد معرف فريد
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// حفظ البيانات في localStorage
function saveData() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
    localStorage.setItem('libraryStudents', JSON.stringify(students));
    localStorage.setItem('libraryBorrowings', JSON.stringify(borrowings));
}

// وظائف التعديل (يمكن تطويرها لاحقاً)
function editBook(bookId) {
    alert('وظيفة التعديل قيد التطوير');
}

function editStudent(studentId) {
    alert('وظيفة التعديل قيد التطوير');
}