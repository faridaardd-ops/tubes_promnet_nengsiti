(function () {
  'use strict';

  const DB_KEY = 'ppdb_bbc_system_v2';

  const DEFAULT_DB = {
    role: null,
    akunAktif: null,
    akunTerdaftar: [],
    noDaftarAktif: 'BBC-2027-001',
    jurusan: [
      { id: 'J01', kode: 'BDP', nama: 'Bisnis Daring dan Pemasaran', kuota: 72 },
      { id: 'J02', kode: 'RPL', nama: 'Rekayasa Perangkat Lunak', kuota: 72 },
      { id: 'J03', kode: 'DKV', nama: 'Desain Komunikasi Visual', kuota: 72 }
    ],
    pendaftar: [
      {
        noDaftar: 'BBC-2027-001',
        nama: 'Rina Rahmawati',
        nisn: '0091234567',
        asalSekolah: 'SMPN 1 Ciwidey',
        noHp: '081234567890',
        jurusan1: 'Rekayasa Perangkat Lunak (RPL)',
        jurusan2: 'Desain Komunikasi Visual (DKV)',
        dokumen: ['Kartu Keluarga (KK)', 'Akta Kelahiran', 'Rapor Semester 1–5', 'Pas Foto 3x4'],
        statusVerifikasi: 'Terverifikasi',
        hasilSeleksi: 'Diterima',
        statusDaftarUlang: 'Belum Daftar Ulang'
      }
    ]
  };

  function bacaDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const salinan = JSON.parse(JSON.stringify(DEFAULT_DB));
        localStorage.setItem(DB_KEY, JSON.stringify(salinan));
        return salinan;
      }
      return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_DB)), JSON.parse(raw));
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
  }

  function tulisDB(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  function cekSudahLogin(db) {
    const data = db || bacaDB();
    return Boolean(data && data.akunAktif && (data.akunAktif.tipe || data.akunAktif.nama || data.akunAktif.email));
  }

  function prosesLogout() {
    const db = bacaDB();
    db.akunAktif = null;
    db.role = null;
    tulisDB(db);
    sinkronTombolAuthNavbar();
    window.location.replace('login.html');
  }

  function sinkronTombolAuthNavbar() {
    const isLoggedIn = cekSudahLogin(bacaDB());

    const desktopBtns = Array.from(
      new Set([
        document.getElementById('authNavBtn'),
        ...document.querySelectorAll('header nav a[href="login.html"], header nav a[href="#logout"]')
      ].filter(Boolean))
    );

    const mobileBtns = Array.from(
      new Set([
        document.getElementById('authMobileBtn'),
        ...document.querySelectorAll('#mobileMenuPanel a[href="login.html"], #mobileMenuPanel a[href="#logout"]')
      ].filter(Boolean))
    );

    const terapkan = (btn, isMobile) => {
      const labelEl = btn.querySelector('#authNavText, #authMobileText, span:last-child');
      const iconEl = btn.querySelector('#authNavIcon, #authMobileIcon, i');

      if (btn._logoutHandler) {
        btn.removeEventListener('click', btn._logoutHandler);
        btn._logoutHandler = null;
      }

      if (isLoggedIn) {
        btn.setAttribute('href', '#logout');
        if (labelEl) labelEl.textContent = 'Logout';
        else btn.textContent = 'Logout';
        if (iconEl) iconEl.className = 'bi bi-box-arrow-right';
        btn.classList.remove('bg-accentGreen', 'hover:bg-accentGreenDark');
        btn.classList.add('bg-red-600', 'hover:bg-red-700');

        const handler = (e) => {
          e.preventDefault();
          prosesLogout();
        };
        btn._logoutHandler = handler;
        btn.addEventListener('click', handler);
      } else {
        btn.setAttribute('href', 'login.html');
        if (labelEl) labelEl.textContent = 'Login';
        else btn.textContent = 'Login';
        if (iconEl) iconEl.className = 'bi bi-box-arrow-in-right';
        btn.classList.remove('bg-red-600', 'hover:bg-red-700');
        btn.classList.add('bg-accentGreen', 'hover:bg-accentGreenDark');
        if (isMobile && !btn.classList.contains('w-full')) {
          btn.classList.add('w-full', 'justify-center');
        }
      }
    };

    desktopBtns.forEach((b) => terapkan(b, false));
    mobileBtns.forEach((b) => terapkan(b, true));
  }

  window.PPDB_BBC = {
    bacaDB,
    tulisDB,
    cekSudahLogin,
    prosesLogout,
    sinkronTombolAuthNavbar
  };

  document.addEventListener('DOMContentLoaded', () => {
    sinkronTombolAuthNavbar();

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobilePanel = document.getElementById('mobileMenuPanel');
    const mobileIcon = document.getElementById('mobileMenuIcon');
    if (mobileBtn && mobilePanel) {
      mobileBtn.addEventListener('click', () => {
        const akanBuka = mobilePanel.classList.contains('hidden');
        mobilePanel.classList.toggle('hidden', !akanBuka);
        mobileBtn.setAttribute('aria-expanded', String(akanBuka));
        if (mobileIcon) {
          mobileIcon.classList.toggle('bi-list', !akanBuka);
          mobileIcon.classList.toggle('bi-x-lg', akanBuka);
        }
      });
    }

    const siteHeader = document.getElementById('siteHeader');
    if (siteHeader) {
      const cekScroll = () => siteHeader.classList.toggle('header-scrolled', window.scrollY > 10);
      cekScroll();
      window.addEventListener('scroll', cekScroll, { passive: true });
    }

    const filterBtns = document.querySelectorAll('[data-filter-jurusan]');
    const cardsJurusan = document.querySelectorAll('.jurusan-card');
    if (filterBtns.length && cardsJurusan.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const pilih = btn.getAttribute('data-filter-jurusan');
          filterBtns.forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          cardsJurusan.forEach((card) => {
            card.classList.toggle('hidden', pilih !== 'semua' && card.getAttribute('data-kategori') !== pilih);
          });
        });
      });
    }
  });
})();