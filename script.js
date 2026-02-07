// Главный объект приложения
const app = {
  // Инициализация
  init() {
    this.setupUI();
    this.setupEventListeners();
    this.checkAuth();
    this.navigate('home');
    document.getElementById('year').textContent = new Date().getFullYear();
  },

  // Информация о пользователе
  currentUser: null,

  // Настройка UI
  setupUI() {
    // Используется для обновления видимости кнопок входа/выхода
    this.updateAuthUI();
  },

  // Обновить UI на основе статуса авторизации
  updateAuthUI() {
    const authLinks = document.getElementById('auth-links');
    const userLinks = document.getElementById('user-links');
    if (this.currentUser) {
      authLinks.classList.add('hidden');
      userLinks.classList.remove('hidden');
    } else {
      authLinks.classList.remove('hidden');
      userLinks.classList.add('hidden');
    }
  },

  // Проверить есть ли пользователь в localStorage
  checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
      this.currentUser = JSON.parse(user);
      this.updateAuthUI();
    }
  },

  // Настроить слушатели событий
  setupEventListeners() {
    // Регистрация
    const regForm = document.getElementById('register-form');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.register();
      });
    }

    // Вход
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.login();
      });
    }

    // Отзывы
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
      reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitReview();
      });
    }

    // Мобильное меню
    const navToggle = document.getElementById('nav-toggle');
    if (navToggle) {
      navToggle.addEventListener('click', () => {
        document.getElementById('nav').classList.toggle('show');
      });
    }

    // FAQ аккордион
    document.querySelectorAll('.faq-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const content = e.target.nextElementSibling;
        document.querySelectorAll('.faq-content').forEach(c => {
          if (c !== content) c.classList.add('hidden');
        });
        content.classList.toggle('hidden');
      });
    });
  },

  // Регистрация
  register() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const agree = document.getElementById('reg-agree').checked;
    const status = document.getElementById('register-status');

    status.textContent = '';
    status.classList.remove('success', 'error', 'info');

    if (!name || !email || !password) {
      status.textContent = 'Заполните все поля!';
      status.classList.add('error');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      status.textContent = 'Некорректный email!';
      status.classList.add('error');
      return;
    }

    if (!agree) {
      status.textContent = 'Согласитесь с условиями использования!';
      status.classList.add('error');
      return;
    }

    // Проверка что такой юзер не существует
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === email)) {
      status.textContent = 'Пользователь с таким email уже существует!';
      status.classList.add('error');
      return;
    }

    // Добавить нового пользователя
    const newUser = {
      id: Date.now(),
      name,
      email,
      password: btoa(password), // простое кодирование
      registeredAt: new Date().toLocaleDateString('ru-RU')
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    status.textContent = 'Регистрация успешна! Переходим на вход...';
    status.classList.add('success');

    setTimeout(() => {
      document.getElementById('register-form').reset();
      this.navigate('login');
    }, 1500);
  },

  // Вход
  login() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const status = document.getElementById('login-status');

    status.textContent = '';
    status.classList.remove('success', 'error', 'info');

    if (!email || !password) {
      status.textContent = 'Заполните все поля!';
      status.classList.add('error');
      return;
    }

    // Проверка в localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === btoa(password));

    if (!user) {
      status.textContent = 'Неверный email или пароль!';
      status.classList.add('error');
      return;
    }

    // Сохранить текущего пользователя
    this.currentUser = { id: user.id, name: user.name, email: user.email, registeredAt: user.registeredAt };
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

    status.textContent = 'Вход успешен!';
    status.classList.add('success');

    this.updateAuthUI();
    setTimeout(() => {
      document.getElementById('login-form').reset();
      this.navigate('profile');
    }, 1500);
  },

  // Выход
  logout() {
    if (confirm('Вы уверены, что хотите выйти?')) {
      localStorage.removeItem('currentUser');
      this.currentUser = null;
      this.updateAuthUI();
      this.navigate('home');
    }
  },

  // Отправить отзыв
  submitReview() {
    const text = document.getElementById('review-text').value.trim();
    const status = document.getElementById('review-status');

    status.textContent = '';
    status.classList.remove('success', 'error');

    if (!text) {
      status.textContent = 'Напишите отзыв!';
      status.classList.add('error');
      return;
    }

    // Сохранить отзыв в localStorage
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    reviews.push({
      author: this.currentUser ? this.currentUser.name : 'Анонимно',
      text,
      date: new Date().toLocaleDateString('ru-RU')
    });
    localStorage.setItem('reviews', JSON.stringify(reviews));

    status.textContent = 'Спасибо за отзыв!';
    status.classList.add('success');
    document.getElementById('review-form').reset();

    setTimeout(() => {
      status.textContent = '';
    }, 3000);
  },

  // Навигация между страницами
  navigate(pageName) {
    // Скрыть все страницы
    document.querySelectorAll('.page').forEach(page => {
      page.classList.add('hidden');
    });

    // Показать нужную страницу
    const page = document.getElementById(`page-${pageName}`);
    if (page) {
      page.classList.remove('hidden');
    }

    // Обновить контент профиля если это страница профиля
    if (pageName === 'profile') {
      if (!this.currentUser) {
        alert('Требуется авторизация!');
        this.navigate('login');
        return;
      }
      document.getElementById('profile-name').textContent = this.currentUser.name;
      document.getElementById('profile-email').textContent = this.currentUser.email;
      document.getElementById('profile-date').textContent = this.currentUser.registeredAt;
    }

    // Закрыть мобильное меню
    document.getElementById('nav').classList.remove('show');

    // Вверх страницы
    window.scrollTo(0, 0);
  }
};

// Инициализировать приложение когда DOM готов
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});

