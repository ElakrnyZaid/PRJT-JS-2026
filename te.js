        let appointments = JSON.parse(localStorage.getItem('myplanner_appointments')) || [];
        let tasks = JSON.parse(localStorage.getItem('myplanner_tasks')) || [];

        let currentDate = new Date();
        let currentMonth = currentDate.getMonth();
        let currentYear = currentDate.getFullYear();
        let selectedDate = new Date();

        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];

        
        document.addEventListener('DOMContentLoaded', () => {
            renderCalendar();
            renderSidePanel(selectedDate);
            renderTodoView();
            updateNotifications();
        });
        
        function playNotification() {
    const sound = document.getElementById("notifSound");

    sound.currentTime = 0;

    sound.play().catch(error => {
        console.log("Sound error:", error);
    });
}

      
        function saveState() {
            localStorage.setItem('myplanner_appointments', JSON.stringify(appointments));
            localStorage.setItem('myplanner_tasks', JSON.stringify(tasks));
            renderCalendar();
            renderSidePanel(selectedDate);
            renderTodoView();
            updateNotifications();
        }

    
        function formatDate(dateObj) {
            const y = dateObj.getFullYear();
            const m = String(dateObj.getMonth() + 1).padStart(2, '0');
            const d = String(dateObj.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        }

        function generateId() {
            return Date.now().toString() + Math.random().toString(36).substr(2, 5);
        }

        
        const views = document.querySelectorAll('.view-section');
        const navLinks = document.querySelectorAll('.nav-links a[data-target]');

        function switchView(targetId) {
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');

            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelector(`.nav-links a[data-target="${targetId}"]`).classList.add('active');

            
            document.getElementById('nav-menu').classList.remove('active');
        }

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                switchView(link.dataset.target);
            });
        });

        document.getElementById('nav-today-btn').addEventListener('click', (e) => {
            e.preventDefault();
            const today = new Date();
            currentMonth = today.getMonth();
            currentYear = today.getFullYear();
            selectedDate = today;
            switchView('calendar-view');
            renderCalendar();
            renderSidePanel(selectedDate);
        });

        document.getElementById('mobile-menu-btn').addEventListener('click', () => {
            document.getElementById('nav-menu').classList.toggle('active');
        });

    
        document.getElementById('prev-month').addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) { currentMonth = 11; currentYear--; }
            renderCalendar();
        });

        document.getElementById('next-month').addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) { currentMonth = 0; currentYear++; }
            renderCalendar();
        });

        function renderCalendar() {
            const calendarGrid = document.getElementById('calendar-grid');
            const display = document.getElementById('month-year-display');
            calendarGrid.innerHTML = '';

            display.textContent = `${monthNames[currentMonth]} ${currentYear}`;

            const firstDay = new Date(currentYear, currentMonth, 1).getDay();
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            const todayStr = formatDate(new Date());
            const selectedStr = formatDate(selectedDate);

            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            days.forEach(day => {
                const div = document.createElement('div');
                div.className = 'day-name';
                div.textContent = day;
                calendarGrid.appendChild(div);
            });

            for (let i = 0; i < firstDay; i++) {
                const div = document.createElement('div');
                div.className = 'day-cell empty';
                calendarGrid.appendChild(div);
            }

            for (let i = 1; i <= daysInMonth; i++) {
                const dateObj = new Date(currentYear, currentMonth, i);
                const dateStr = formatDate(dateObj);

                const div = document.createElement('div');
                div.className = 'day-cell';
                div.textContent = i;

                if (dateStr === todayStr) div.classList.add('today');
                if (dateStr === selectedStr && currentMonth === selectedDate.getMonth() && currentYear === selectedDate.getFullYear()) {
                    div.classList.add('selected');
                }

          
                const dayEvents = appointments.filter(a => a.date === dateStr);
                const dayTasks = tasks.filter(t => t.dueDate === dateStr);

                if (dayEvents.length > 0 || dayTasks.length > 0) {
                    const dotsContainer = document.createElement('div');
                    dotsContainer.className = 'day-dots';

                    if (dayEvents.length > 0) {
                        const dot = document.createElement('div');
                        dot.className = 'dot';
                        dot.style.backgroundColor = 'var(--accent)';
                        dotsContainer.appendChild(dot);
                    }
                    if (dayTasks.length > 0) {
                        const dot = document.createElement('div');
                        dot.className = 'dot';
                        dot.style.backgroundColor = 'var(--pri-medium)';
                        dotsContainer.appendChild(dot);
                    }
                    div.appendChild(dotsContainer);
                }

                div.onclick = () => {
                    selectedDate = dateObj;
                    renderCalendar();
                    renderSidePanel(selectedDate);
                };

                calendarGrid.appendChild(div);
            }
        }


        function renderSidePanel(dateObj) {
            const dateStr = formatDate(dateObj);
            const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

            document.getElementById('side-panel-date').textContent = formattedDate;

            const container = document.getElementById('side-panel-items');
            container.innerHTML = '';

            const dayEvents = appointments.filter(a => a.date === dateStr);
            const dayTasks = tasks.filter(t => t.dueDate === dateStr);

            if (dayEvents.length === 0 && dayTasks.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">☕</div>
                        <div>Looks like a clear day!</div>
                    </div>
                `;
                return;
            }

           
            dayEvents.sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59')).forEach(evt => {
                const div = document.createElement('div');
                div.className = `item-card ${evt.category}`;
                div.innerHTML = `
                    <div class="item-header">
                        <div class="item-title">📅 ${evt.title}</div>
                        <div class="item-time">${evt.time || 'All Day'}</div>
                    </div>
                    ${evt.desc ? `<div class="item-desc">${evt.desc}</div>` : ''}
                    <div class="item-actions">
                        <button class="icon-btn" title="Delete Appointment" onclick="deleteAppointment('${evt.id}')">🗑️</button>
                    </div>
                `;
                container.appendChild(div);
            });

           
            dayTasks.forEach(task => {
                const div = document.createElement('div');
                div.className = `item-card`;
                div.style.borderLeftColor = task.completed ? 'var(--border-color)' : 'var(--pri-medium)';
                if (task.completed) div.style.opacity = '0.7';

                div.innerHTML = `
                    <div class="item-header" style="align-items: center;">
                        <div class="item-title" style="${task.completed ? 'text-decoration: line-through;' : ''}">
                            <input type="checkbox" style="margin-right: 8px; accent-color: var(--accent);" 
                                   ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}')">
                            ${task.title}
                        </div>
                        <div class="badge-priority pri-${task.priority}">${task.priority}</div>
                    </div>
                    ${task.notes ? `<div class="item-desc">${task.notes}</div>` : ''}
                    <div class="item-actions">
                        <button class="icon-btn" title="Delete Task" onclick="deleteTask('${task.id}')">🗑️</button>
                    </div>
                `;
                container.appendChild(div);
            });
        }


        function renderTodoView() {
            const todayStr = formatDate(new Date());

            const todayTasks = tasks.filter(t => t.dueDate === todayStr && !t.completed);
            const upcomingTasks = tasks.filter(t => t.dueDate > todayStr && !t.completed);
            const completedTasks = tasks.filter(t => t.completed);

   
            const pastDueTasks = tasks.filter(t => t.dueDate < todayStr && !t.completed);
            const allCurrentTasks = [...pastDueTasks, ...todayTasks];

            renderTaskList('todo-today-list', allCurrentTasks);
            document.getElementById('todo-today-count').textContent = allCurrentTasks.length;

            renderTaskList('todo-upcoming-list', upcomingTasks);
            document.getElementById('todo-upcoming-count').textContent = upcomingTasks.length;

            renderTaskList('todo-completed-list', completedTasks);
            document.getElementById('todo-completed-count').textContent = completedTasks.length;
        }

        function renderTaskList(containerId, list) {
            const container = document.getElementById(containerId);
            container.innerHTML = '';

            if (list.length === 0) {
                container.innerHTML = `<div class="empty-state" style="padding: 1.5rem 0; gap: 0.5rem;">
                                        <div style="font-size: 2rem; opacity: 0.3;">✓</div>
                                        <div>All caught up!</div>
                                       </div>`;
                return;
            }

            list.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

            list.forEach(task => {
                const div = document.createElement('div');
                div.className = `task-item ${task.completed ? 'completed' : ''}`;

                // Indicate if overdue
                const isOverdue = !task.completed && task.dueDate < formatDate(new Date());
                const dateDisplay = isOverdue ? `<span style="color: var(--pri-high); font-weight: 600;">⚠️ Overdue (${task.dueDate})</span>` : `📅 ${task.dueDate}`;

                div.innerHTML = `
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}')">
                    <div class="task-content">
                        <div class="task-title">${task.title}</div>
                        <div class="task-meta">
                            <span>${dateDisplay}</span>
                            <span class="badge-priority pri-${task.priority}">${task.priority}</span>
                        </div>
                    </div>
                    <button class="icon-btn" onclick="deleteTask('${task.id}')">🗑️</button>
                `;
                container.appendChild(div);
            });
        }

        window.toggleTask = function (id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveState();
            }
        };

        window.deleteTask = function (id) {
            tasks = tasks.filter(t => t.id !== id);
            saveState();
        };

        window.deleteAppointment = function (id) {
            appointments = appointments.filter(a => a.id !== id);
            saveState();
        };

     
        const bellIcon = document.getElementById('bell-icon');
        const notifDropdown = document.getElementById('notif-dropdown');

        bellIcon.addEventListener('click', () => {
            notifDropdown.classList.toggle('active');
        });

    
        document.addEventListener('click', (e) => {
            if (!bellIcon.contains(e.target) && !notifDropdown.contains(e.target)) {
                notifDropdown.classList.remove('active');
            }
        });
    function playNotificationSound() {
    document.getElementById("notifSound").play();
}
        function updateNotifications() {
            const todayStr = formatDate(new Date());
            const todayAppointments = appointments.filter(a => a.date === todayStr);
            const todayTasks = tasks.filter(t => t.dueDate === todayStr && !t.completed);

            const count = todayAppointments.length + todayTasks.length;
            const badge = document.getElementById('notif-badge');

            if (count > 0) {
                badge.textContent = count > 9 ? '9+' : count;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }

            const notifList = document.getElementById('notif-list');
            notifList.innerHTML = '';

            if (count === 0) {
                notifList.innerHTML = `
                    <div class="notif-item" style="cursor: default; text-align: center;">
                        <div class="notif-title" style="color: var(--text-muted)">No upcoming items today!</div>
                    </div>`;
                return;
            }

            const allItems = [
                ...todayAppointments.map(a => ({ ...a, type: 'appointment', sortTime: a.time || '23:59' })),
                ...todayTasks.map(t => ({ ...t, type: 'task', sortTime: '23:59' }))
            ];

            allItems.sort((a, b) => a.sortTime.localeCompare(b.sortTime));

            allItems.forEach(item => {
                const div = document.createElement('div');
                div.className = 'notif-item';
                div.innerHTML = `
                    <div class="notif-time">${item.type === 'appointment' ? (item.time || 'All Day') : 'Task Due'}</div>
                    <div class="notif-title">${item.title}</div>
                `;
                div.onclick = () => {
                    const today = new Date();
                    selectedDate = today;
                    currentMonth = today.getMonth();
                    currentYear = today.getFullYear();

                    notifDropdown.classList.remove('active');
                    switchView('calendar-view');
                    renderCalendar();
                    renderSidePanel(selectedDate);
                };
                notifList.appendChild(div);
            });
        }

        
        function openModal(id) {
            document.getElementById(id).classList.add('active');
        }

        window.closeModal = function (id) {
            document.getElementById(id).classList.remove('active');
            if (id === 'appointment-modal') document.getElementById('appointment-form').reset();
            if (id === 'task-modal') document.getElementById('task-form').reset();
        };

        window.openAppointmentModal = function () {
            document.getElementById('app-date').value = formatDate(selectedDate);
            openModal('appointment-modal');
        };

        window.openTaskModal = function (useToday = false) {
            document.getElementById('task-date').value = formatDate(useToday ? new Date() : selectedDate);
            openModal('task-modal');
        };

     
        document.getElementById('appointment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = generateId();

            appointments.push({
                id,
                title: document.getElementById('app-title').value,
                date: document.getElementById('app-date').value,
                time: document.getElementById('app-time').value,
                category: document.getElementById('app-category').value,
                desc: document.getElementById('app-desc').value
            });

            saveState();
            closeModal('appointment-modal');
        });

        document.getElementById('task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = generateId();

            tasks.push({
                id,
                title: document.getElementById('task-title').value,
                dueDate: document.getElementById('task-date').value,
                priority: document.getElementById('task-priority').value,
                notes: document.getElementById('task-notes').value,
                completed: false
            });

            saveState();
            closeModal('task-modal');
        });


    