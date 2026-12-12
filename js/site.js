
(() => {

    const cfg = window.SITE_CONFIG || {};

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));


    // INI UNTUK MENU NAVIGASI ^-^
    const menu = $('.menu-btn');
    const nav = $('.nav-links');

    menu?.addEventListener('click', () => {
        const open = nav.classList.toggle('open');

        menu.setAttribute('aria-expanded', String(open));
    });


    // INI UNTUK NAVIGASI HALAMAN AKTIF ^-^
    const page = document.body.dataset.page;

    $$(`[data-nav="${page}"]`).forEach(a => {
        a.classList.add('current');
    });


    // INI UNTUK LINK MEDIA SOSIAL ^-^
    $$('[data-social]').forEach(a => {

        const url = cfg.social?.[a.dataset.social];

        if (url && url !== '#') {
            a.href = url;
        } else {
            a.addEventListener('click', e => {
                e.preventDefault();

                showToast(
                    'Tautan media sosial perlu diisi pada js/config.js'
                );
            });
        }

    });


    // NOTIFIKASI
    function showToast(msg) {

        const el = $('.toast');

        if (!el) return;

        el.textContent = msg;
        el.classList.add('show');

        clearTimeout(showToast.t);

        showToast.t = setTimeout(() => {
            el.classList.remove('show');
        }, 2400);

    }


    // MEMBUKA MODAL
    function openModal(id) {

        const m = document.getElementById(id);

        if (!m) return;

        m.classList.add('open');
        m.setAttribute('aria-hidden', 'false');

        document.body.classList.add('locked');

    }


    // MENUTUP MODAL
    function closeModal(m) {

        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');

        if (!$('.modal.open') && !$('.checkout-modal.open')) {
            document.body.classList.remove('locked');
        }

    }


    // TOMBOL MEMBUKA MODAL
    $$('[data-open-modal]').forEach(b => {

        b.addEventListener('click', () => {
            openModal(b.dataset.openModal);
        });

    });


    // TOMBOL MENUTUP MODAL
    $$('.modal').forEach(m => {

        m.addEventListener('click', e => {

            if (
                e.target === m ||
                e.target.closest('.modal-close')
            ) {
                closeModal(m);
            }

        });

    });


    // DATA RESEP
    const recipes = {

        sambal: {
            title: 'Sambal Ikan Salai',

            desc: 'Sambal pedas dengan aroma ikan salai yang kuat dan nikmat disantap bersama nasi hangat.',

            image: 'assets/resep/sambal-ikan-salai.png',

            ingredients: [
                '200 gram ikan salai patin atau lele',
                '10 buah cabai merah dan cabai rawit sesuai selera',
                '5 siung bawang merah',
                '2 siung bawang putih',
                '1 buah tomat',
                'Garam, gula, dan minyak secukupnya'
            ],

            steps: [
                'Goreng sebentar ikan salai, lalu sisihkan.',
                'Haluskan cabai, bawang merah, bawang putih, dan tomat.',
                'Tumis bumbu hingga harum dan matang.',
                'Tambahkan garam serta gula, lalu koreksi rasa.',
                'Masukkan ikan salai dan aduk perlahan hingga sambal merata.'
            ]
        },


        gulai: {
            title: 'Gulai Ikan Salai',

            desc: 'Gulai santan gurih dengan rempah pilihan yang berpadu dengan aroma asap khas ikan salai.',

            image: 'assets/resep/gulai-ikan-salai.png',

            ingredients: [
                '300 gram ikan salai',
                '500 ml santan',
                '6 siung bawang merah',
                '3 siung bawang putih',
                'Cabai merah, kunyit, jahe, dan kemiri',
                'Serai, daun salam, daun kunyit, garam'
            ],

            steps: [
                'Cuci ikan salai seperlunya dan tiriskan.',
                'Haluskan bawang, cabai, kunyit, jahe, dan kemiri.',
                'Tumis bumbu bersama serai dan daun hingga harum.',
                'Tuangkan santan, aduk perlahan agar tidak pecah.',
                'Masukkan ikan salai dan masak dengan api kecil hingga bumbu meresap.'
            ]
        },

        mangut: {
            title: 'Mangut Ikan Salai',
            desc: 'Mangut ikan salai dengan kuah santan berbumbu rempah dan cita rasa gurih, pedas, serta aroma asap yang khas.',
            image: 'assets/resep/mangut-ikan-salai.png',
            ingredients: [
            '300 gram ikan salai',
            '500 ml santan',
            '5 siung bawang merah',
            '3 siung bawang putih',
            '5 buah cabai merah',
            'Cabai rawit sesuai selera',
            '2 cm kencur',
            '2 lembar daun salam',
            '1 batang serai',
            'Garam dan gula secukupnya'
    ],
    steps: [
        'Goreng ikan salai sebentar, lalu tiriskan.',
        'Haluskan bawang merah, bawang putih, cabai, dan kencur.',
        'Tumis bumbu halus bersama daun salam dan serai hingga harum.',
        'Tuangkan santan dan aduk perlahan.',
        'Masukkan ikan salai, lalu masak dengan api kecil.',
        'Tambahkan garam dan gula, kemudian koreksi rasa.',
        'Masak hingga bumbu meresap dan kuah matang.'
    ]
},
    };


    // MENAMPILKAN DETAIL RESEP
    $$('[data-recipe]').forEach(btn => {

        btn.addEventListener('click', () => {

            const r = recipes[btn.dataset.recipe];

            if (!r) return;

            const target = $('.recipe-modal-content');

            target.innerHTML = `

                <img src="${r.image}" alt="${r.title}">

                <div class="recipe-detail">

                    <span class="eyebrow">
                        INSPIRASI RESEP
                    </span>

                    <h2>${r.title}</h2>

                    <p>${r.desc}</p>

                    <h3>Bahan-bahan</h3>

                    <ul>
                        ${r.ingredients.map(x => `<li>${x}</li>`).join('')}
                    </ul>

                    <h3>Cara Memasak</h3>

                    <ol>
                        ${r.steps.map(x => `<li>${x}</li>`).join('')}
                    </ol>

                </div>

            `;

            openModal('recipe-modal');

        });

    });


    // FORM KONTAK KE WHATSAPP
    $('#contact-form')?.addEventListener('submit', e => {

        e.preventDefault();

        const d = Object.fromEntries(
            new FormData(e.currentTarget).entries()
        );

        const text = `
Halo Ikan Salai Bang AL.

Nama: ${d.name}
Nomor WhatsApp: ${d.phone}
Pesan: ${d.message}
        `;

        window.open(
            `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(text)}`,
            '_blank',
            'noopener'
        );

        showToast(
            'Pesan disiapkan. Silakan kirim melalui WhatsApp.'
        );

        e.currentTarget.reset();

    });


    // TOMBOL ESCAPE UNTUK MENUTUP MODAL
    document.addEventListener('keydown', e => {

        if (e.key === 'Escape') {

            $$('.modal.open').forEach(closeModal);

        }

    });

})();
