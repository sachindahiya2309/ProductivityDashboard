// script.js

(function() {
    "use strict";

    // ---------- DOM refs ----------
    const taskList = document.getElementById('taskList');
    const taskForm = document.getElementById('taskForm');
    const taskTitle = document.getElementById('taskTitle');
    const taskCategory = document.getElementById('taskCategory');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeLabel = document.getElementById('themeLabel');
    const completedSpan = document.getElementById('completedCount');
    const pendingSpan = document.getElementById('pendingCount');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    // ---------- state ----------
    let tasks = [];
    let taskIdCounter = 0;
    let currentFilter = '';

    // ---------- helpers ----------
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'complete').length;
        const pending = total - completed;
        completedSpan.textContent = completed;
        pendingSpan.textContent = pending;
    }

    // ---------- render tasks (using DocumentFragment) ----------
    function renderTasks(filter = '') {
        const fragment = document.createDocumentFragment();
        const filtered = filter 
            ? tasks.filter(t => t.category.toLowerCase().includes(filter.toLowerCase()))
            : tasks;

        if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.textContent = '✨ No tasks here. Add one!';
            empty.style.gridColumn = '1 / -1';
            empty.style.textAlign = 'center';
            empty.style.opacity = '0.6';
            fragment.appendChild(empty);
        } else {
            filtered.forEach(task => {
                const card = createTaskCard(task);
                fragment.appendChild(card);
            });
        }

        taskList.innerHTML = '';
        taskList.appendChild(fragment);
        updateStats();
    }

    // ---------- create task card (DOM manipulation) ----------
    function createTaskCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        if (task.status === 'complete') card.classList.add('completed');

        // data attributes (dataset, setAttribute, getAttribute)
        card.setAttribute('data-id', task.id);
        card.setAttribute('data-status', task.status);
        card.setAttribute('data-category', task.category);
        // also using dataset
        card.dataset.id = task.id;
        card.dataset.status = task.status;
        card.dataset.category = task.category;

        // title
        const titleEl = document.createElement('div');
        titleEl.className = 'task-title';
        titleEl.textContent = task.title;

        // category badge
        const catEl = document.createElement('span');
        catEl.className = 'task-category';
        catEl.textContent = task.category;

        // actions
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.textContent = '✏️ Edit';
        editBtn.dataset.action = 'edit';

        const completeBtn = document.createElement('button');
        completeBtn.textContent = task.status === 'complete' ? '↩️ Undo' : '✅ Complete';
        completeBtn.dataset.action = 'complete';

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️ Delete';
        deleteBtn.dataset.action = 'delete';

        actions.append(editBtn, completeBtn, deleteBtn);

        card.append(titleEl, catEl, actions);

        // ---- demonstrate Attributes vs Properties ----
        // when we create an input programmatically (just for demo)
        // we set attribute vs property
        const demoInput = document.createElement('input');
        demoInput.type = 'text';
        demoInput.setAttribute('value', 'attr-value');  // attribute
        demoInput.value = 'prop-value';                 // property
        // append as hidden demo (just to show in console)
        card.appendChild(demoInput);
        demoInput.style.display = 'none';
        // log difference (visible when task is created)
        console.log('🔍 Attribute vs Property demo (task card):');
        console.log('  input.getAttribute("value") =', demoInput.getAttribute('value')); // "attr-value"
        console.log('  input.value =', demoInput.value); // "prop-value"
        console.log('  💡 attribute reflects initial HTML, property reflects current state.');

        return card;
    }

    // ---------- add task ----------
    function addTask(title, category) {
        const newTask = {
            id: ++taskIdCounter,
            title: title.trim(),
            category: category,
            status: 'pending'
        };
        tasks.push(newTask);
        renderTasks(currentFilter);
    }

    // ---------- delete task ----------
    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks(currentFilter);
    }

    // ---------- toggle complete ----------
    function toggleComplete(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.status = task.status === 'complete' ? 'pending' : 'complete';
            renderTasks(currentFilter);
        }
    }

    // ---------- edit task (prompt) ----------
    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;
        const newTitle = prompt('Edit task title:', task.title);
        if (newTitle !== null && newTitle.trim() !== '') {
            task.title = newTitle.trim();
            renderTasks(currentFilter);
        }
    }

    // ---------- Event Delegation (parent container) ----------
    taskList.addEventListener('click', function(e) {
        const target = e.target.closest('button');
        if (!target) return;

        const card = target.closest('.task-card');
        if (!card) return;

        // get id from dataset (or getAttribute)
        const id = parseInt(card.dataset.id, 10);
        if (isNaN(id)) return;

        const action = target.dataset.action;
        if (action === 'delete') {
            deleteTask(id);
        } else if (action === 'complete') {
            toggleComplete(id);
        } else if (action === 'edit') {
            editTask(id);
        }
    });

    // ---------- form submit ----------
    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const title = taskTitle.value.trim();
        const category = taskCategory.value;
        if (!title) {
            alert('Please enter a task title.');
            return;
        }

        // demonstrate attribute vs property on input
        console.log('📝 Form submit - Attribute vs Property:');
        console.log('  taskTitle.getAttribute("value") =', taskTitle.getAttribute('value'));
        console.log('  taskTitle.value =', taskTitle.value);
        console.log('  💡 .value reflects current user input, .getAttribute("value") returns initial value.');

        addTask(title, category);
        taskTitle.value = '';   // clear
        taskTitle.focus();
    });

    // ---------- theme toggle (dataset, classList, setAttribute) ----------
    function toggleTheme() {
        const body = document.body;
        const current = body.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        body.setAttribute('data-theme', next);
        // also store in a custom data attribute on body (demonstration)
        body.dataset.theme = next;

        // update button
        if (next === 'dark') {
            themeIcon.textContent = '🌙';
            themeLabel.textContent = 'Dark';
        } else {
            themeIcon.textContent = '☀️';
            themeLabel.textContent = 'Light';
        }

        // also set on toggle button itself (extra demo)
        themeToggle.setAttribute('data-theme', next);
        console.log(`🌓 Theme switched to ${next} (data-theme="${next}")`);
    }

    themeToggle.addEventListener('click', toggleTheme);

    // ---------- clear all tasks (with DocumentFragment bonus) ----------
    clearAllBtn.addEventListener('click', function() {
        if (tasks.length === 0) return;
        if (confirm('Delete all tasks?')) {
            tasks = [];
            renderTasks(currentFilter);
        }
    });

    // ---------- search / filter by category ----------
    searchBtn.addEventListener('click', function() {
        const val = searchInput.value.trim();
        currentFilter = val;
        renderTasks(currentFilter);
    });

    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });

    // ---------- EVENT PROPAGATION DEMO (bubbling & capturing) ----------
    const grandparent = document.getElementById('grandparent');
    const parent = document.getElementById('parent');
    const childBtn = document.getElementById('childButton');

    // Capturing phase (third param true)
    grandparent.addEventListener('click', function(e) {
        console.log('🟦 Capturing  ▶ Grandparent');
    }, true);

    parent.addEventListener('click', function(e) {
        console.log('🟩 Capturing  ▶ Parent');
    }, true);

    childBtn.addEventListener('click', function(e) {
        console.log('🟨 Target (Child)');
    }, true); // capturing on child too (but it's the target)

    // Bubbling phase (third param false or omitted)
    grandparent.addEventListener('click', function(e) {
        console.log('🟦 Bubbling   ▶ Grandparent');
    });

    parent.addEventListener('click', function(e) {
        console.log('🟩 Bubbling   ▶ Parent');
    });

    childBtn.addEventListener('click', function(e) {
        console.log('🟨 Bubbling   ▶ Child (target)');
        // stop propagation? we keep it to show full flow
        // e.stopPropagation(); // uncomment to see difference
    });

    // extra info in console
    console.log('✅ Event Propagation demo ready. Click the Child button.');
    console.log('📌 Order: Capturing (top→down) → Target → Bubbling (bottom→up)');

    // ---------- initial render ----------
    // seed with a couple tasks
    tasks.push({
        id: ++taskIdCounter,
        title: 'Build Task Manager',
        category: 'work',
        status: 'pending'
    });
    tasks.push({
        id: ++taskIdCounter,
        title: 'Review DOM concepts',
        category: 'personal',
        status: 'complete'
    });
    renderTasks();

    // set initial theme from body (light by default)
    if (!document.body.hasAttribute('data-theme')) {
        document.body.setAttribute('data-theme', 'light');
    }

    console.log('🚀 Task Manager initialized.');
    console.log('📖 See README for explanation of Rendering Pipeline, Event Bubbling, Capturing, Delegation.');
})();