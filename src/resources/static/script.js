// Получение даты свадьбы с сервера
async function loadWeddingDate() {
    try {
        const response = await fetch('/api/config');

        if (!response.ok) {
            throw new Error('Не удалось получить дату свадьбы');
        }

        const config = await response.json();

        document.title =
            `Анастасия и Никита — свадьба ${config.weddingDate}`;

        document.getElementById('wedding-date').textContent =
            config.weddingDate;

        document.getElementById('wedding-date-short').textContent =
            config.weddingDateShort;

        document.getElementById('wedding-date-event').textContent =
            config.weddingDateShort;

    } catch (error) {
        console.error('Ошибка загрузки даты:', error);

        document.getElementById('wedding-date').textContent =
            '25 декабря 2026';

        document.getElementById('wedding-date-short').textContent =
            '25.12.2026';

        document.getElementById('wedding-date-event').textContent =
            '25.12.2026';
    }
}

loadWeddingDate();

// Музыка
const bgm = document.getElementById('bgm');
const mbtn = document.getElementById('music');

bgm.volume = 0.6;
let userPaused = false;

function setMusic(on) {
    mbtn.classList.toggle('on', on);
    mbtn.setAttribute('aria-pressed', on);
    mbtn.setAttribute(
        'aria-label',
        on ? 'Выключить музыку' : 'Включить музыку'
    );
}

async function startMusic() {
    try {
        await bgm.play();
        setMusic(true);
        return true;
    } catch (e) {
        setMusic(false);
        return false;
    }
}

mbtn.addEventListener('click', () => {
    if (bgm.paused) {
        userPaused = false;
        startMusic();
    } else {
        bgm.pause();
        userPaused = true;
        setMusic(false);
    }
});

bgm.addEventListener('ended', () => {
    bgm.currentTime = 0;
    bgm.play().catch(() => {});
});

startMusic();

['pointerdown', 'touchend', 'keydown'].forEach(ev =>
    document.addEventListener(ev, function h(e) {
        if (e.target.closest && e.target.closest('.music')) return;

        if (userPaused || !bgm.paused) {
            document.removeEventListener(ev, h);
            return;
        }

        startMusic().then(ok => {
            if (ok) document.removeEventListener(ev, h);
        });
    })
);

// Форма RSVP
const f = document.getElementById('f');
const msg = document.getElementById('msg');
const btn = document.getElementById('send');
const more = document.getElementById('more');

const att = () => f.att.value === 'yes';

f.addEventListener('change', () => {
    more.classList.toggle('hide', !att());
});

// Спутники (не больше 10)
const MAX_COMP = 10;
const compBox = document.getElementById('companions');
const addBtn = document.getElementById('addComp');

function updateAddBtn() {
    addBtn.classList.toggle('hide', compBox.children.length >= MAX_COMP);
}

function addCompanion() {
    if (compBox.children.length >= MAX_COMP) return;

    const row = document.createElement('div');
    row.className = 'comp-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 100;
    input.placeholder = 'Имя спутника';
    input.setAttribute('aria-label', 'Имя спутника');

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'comp-del';
    del.textContent = '×';
    del.setAttribute('aria-label', 'Удалить спутника');
    del.addEventListener('click', () => {
        row.remove();
        updateAddBtn();
    });

    row.append(input, del);
    compBox.appendChild(row);
    input.focus();
    updateAddBtn();
}

addBtn.addEventListener('click', addCompanion);

f.addEventListener('submit', async e => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();

    if (!name) {
        msg.className = 'err';
        msg.textContent = 'Укажите, пожалуйста, имя';
        return;
    }

    btn.disabled = true;
    msg.className = '';
    msg.textContent = 'Отправляем…';

    const companions = att()
        ? [...compBox.querySelectorAll('input')]
            .map(i => i.value.trim())
            .filter(Boolean)
        : [];

    try {
        const r = await fetch('/api/rsvp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                attending: att(),
                guests: att() ? 1 + companions.length : null,
                companions,
                food: document.getElementById('food').value,
                drinks: [
                    ...f.querySelectorAll('input[name=drink]:checked')
                ].map(i => i.value).join(', '),
                message: document.getElementById('message').value,
                website: document.getElementById('website').value
            })
        });

        const d = await r.json().catch(() => ({}));

        if (!r.ok) {
            throw new Error(
                d.error || 'Ошибка отправки'
            );
        }

        f.reset();
        compBox.innerHTML = '';
        updateAddBtn();
        more.classList.remove('hide');

        msg.className = 'ok';
        msg.textContent = 'Спасибо! Ваш ответ получен.';

    } catch (err) {
        msg.className = 'err';
        msg.textContent = err.message;

    } finally {
        btn.disabled = false;
    }
});