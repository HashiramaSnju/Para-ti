document.addEventListener('DOMContentLoaded', () => {
    // --- CONFIGURACIÓN DE CONTACTO ---
    // Reemplaza con tu número de teléfono de WhatsApp (incluyendo código de país, ej. 521234567890 para México)
    const MI_TELEFONO = "529933440942";
    // Reemplaza con tu dirección de correo electrónico de Gmail o destino
    const MI_CORREO = "saul.georgana14@gmail.com";

    // State management
    const appState = {
        noClickCount: 0,
        selectedDate: null,
        selectedTime: null,
        selectedFood: null,
        currentYear: 2026,
        currentMonth: 6, // 0-indexed, so 6 is July
    };

    const monthNames = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

    // DOM Elements
    const stepProposal = document.getElementById('step-proposal');
    const stepCalendar = document.getElementById('step-calendar');
    const stepFood = document.getElementById('step-food');
    const stepConfirmation = document.getElementById('step-confirmation');

    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const noAlert = document.getElementById('no-alert');
    const btnAlertOk = document.getElementById('btn-alert-ok');

    const calendarDaysContainer = document.getElementById('calendar-days');
    const calendarMonthYear = document.getElementById('calendar-month-year');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');

    const timeSelector = document.getElementById('time-selector');
    const btnSetDate = document.getElementById('btn-set-date');

    const menuCards = document.querySelectorAll('.menu-card');
    const btnSetFood = document.getElementById('btn-set-food');

    const summaryDate = document.getElementById('summary-date');
    const summaryTime = document.getElementById('summary-time');
    const summaryFood = document.getElementById('summary-food');

    // --- STEP 1: PROPUESTA LOGIC ---

    // NO Button Interaction
    const moveNoButton = () => {
        // Calculate random coordinates inside the window viewport, keeping button visible
        const padding = 20;
        const btnRect = btnNo.getBoundingClientRect();

        // Switch position to absolute fixed if not already
        if (!btnNo.classList.contains('btn-no-absolute')) {
            btnNo.classList.add('btn-no-absolute');
        }

        const maxX = window.innerWidth - btnRect.width - padding;
        const maxY = window.innerHeight - btnRect.height - padding;

        const newX = Math.max(padding, Math.floor(Math.random() * maxX));
        const newY = Math.max(padding, Math.floor(Math.random() * maxY));

        btnNo.style.left = `${newX}px`;
        btnNo.style.top = `${newY}px`;
    };

    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        appState.noClickCount++;

        if (appState.noClickCount >= 3) {
            // Restore NO button style and position
            btnNo.classList.remove('btn-no-absolute');
            btnNo.style.left = '';
            btnNo.style.top = '';

            // Show cute forced-yes alert
            noAlert.classList.remove('hidden');
        } else {
            moveNoButton();
        }
    });

    // Alert OK button click -> transition to calendar
    btnAlertOk.addEventListener('click', () => {
        noAlert.classList.add('hidden');
        transitionToStep(stepCalendar);
    });

    // YES button click -> transition to calendar
    btnYes.addEventListener('click', () => {
        transitionToStep(stepCalendar);
    });


    // --- STEP 2: CALENDAR & TIME LOGIC ---

    // Afternoon hours: 1-hour interval, e.g. 1:00 PM to 9:00 PM
    const afternoonHours = [
        "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM",
        "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"
    ];

    // Render time slots
    const renderTimeSlots = () => {
        timeSelector.innerHTML = '';
        afternoonHours.forEach(hour => {
            const slot = document.createElement('div');
            slot.classList.add('time-slot');
            slot.textContent = hour;
            slot.addEventListener('click', () => {
                document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                slot.classList.add('selected');
                appState.selectedTime = hour;
                validateCalendarStep();
            });
            timeSelector.appendChild(slot);
        });
    };

    // Render Calendar
    const renderCalendar = (year, month) => {
        calendarMonthYear.textContent = `${monthNames[month]} ${year}`;
        calendarDaysContainer.innerHTML = '';

        // Get first day of the month
        const firstDayIndex = new Date(year, month, 1).getDay();
        // Get total days in the month
        const totalDays = new Date(year, month + 1, 0).getDate();

        // Render empty cells for days from previous month
        for (let i = 0; i < firstDayIndex; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.classList.add('calendar-day', 'empty');
            calendarDaysContainer.appendChild(emptyDay);
        }

        // Today's date context: July 9, 2026
        const today = new Date(2026, 6, 9);

        // Render actual days
        for (let day = 1; day <= totalDays; day++) {
            const dayCell = document.createElement('div');
            dayCell.classList.add('calendar-day');
            dayCell.textContent = day;

            const cellDate = new Date(year, month, day);

            // Disable past dates relative to the context date (July 9, 2026)
            if (cellDate < today) {
                dayCell.classList.add('disabled');
            } else {
                dayCell.addEventListener('click', () => {
                    document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active'));
                    dayCell.classList.add('active');
                    appState.selectedDate = cellDate;
                    validateCalendarStep();
                });
            }

            // Keep selected active if re-rendered
            if (appState.selectedDate &&
                appState.selectedDate.getDate() === day &&
                appState.selectedDate.getMonth() === month &&
                appState.selectedDate.getFullYear() === year) {
                dayCell.classList.add('active');
            }

            calendarDaysContainer.appendChild(dayCell);
        }
    };

    // Calendar Navigation
    prevMonthBtn.addEventListener('click', () => {
        appState.currentMonth--;
        if (appState.currentMonth < 0) {
            appState.currentMonth = 11;
            appState.currentYear--;
        }
        renderCalendar(appState.currentYear, appState.currentMonth);
    });

    nextMonthBtn.addEventListener('click', () => {
        appState.currentMonth++;
        if (appState.currentMonth > 11) {
            appState.currentMonth = 0;
            appState.currentYear++;
        }
        renderCalendar(appState.currentYear, appState.currentMonth);
    });

    const validateCalendarStep = () => {
        if (appState.selectedDate && appState.selectedTime) {
            btnSetDate.classList.remove('disabled');
            btnSetDate.removeAttribute('disabled');
        } else {
            btnSetDate.classList.add('disabled');
            btnSetDate.setAttribute('disabled', 'true');
        }
    };

    btnSetDate.addEventListener('click', () => {
        if (appState.selectedDate && appState.selectedTime) {
            transitionToStep(stepFood);
        }
    });


    // --- STEP 3: FOOD MENU LOGIC ---
    menuCards.forEach(card => {
        card.addEventListener('click', () => {
            menuCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            appState.selectedFood = card.getAttribute('data-food');

            // Enable next button
            btnSetFood.classList.remove('disabled');
            btnSetFood.removeAttribute('disabled');
        });
    });

    btnSetFood.addEventListener('click', () => {
        if (appState.selectedFood) {
            populateSummary();
            transitionToStep(stepConfirmation);
        }
    });


    // --- STEP 4: CONFIRMACIÓN LOGIC ---
    const populateSummary = () => {
        let dateString = '';
        if (appState.selectedDate) {
            const dayOfWeek = dayNames[appState.selectedDate.getDay()];
            const dayOfMonth = appState.selectedDate.getDate();
            const monthName = monthNames[appState.selectedDate.getMonth()];
            dateString = `${dayOfWeek}, ${dayOfMonth} de ${monthName}`;
            summaryDate.textContent = dateString;
        }

        const timeString = appState.selectedTime || '';
        summaryTime.textContent = timeString;

        // Match emoji with food choice
        let emoji = '🍴';
        if (appState.selectedFood === 'Pizza') emoji = '🍕';
        else if (appState.selectedFood === 'Sushi') emoji = '🍣';
        else if (appState.selectedFood === 'Hamburguesa') emoji = '🍔';
        else if (appState.selectedFood === 'Pasta') emoji = '🍝';
        else if (appState.selectedFood === 'Tacos') emoji = '🌮';
        else if (appState.selectedFood === 'Ramen') emoji = '🍜';

        summaryFood.textContent = `${appState.selectedFood} ${emoji}`;

        // Generar mensaje para enviar
        const messageText = `¡Hola! Ya agendé nuestra cita: \n📅 Fecha: ${dateString}\n⏰ Hora: ${timeString}\n🍕 Comida: ${appState.selectedFood} ${emoji}\n\n¡No puedo esperar para salir contigo! 💖`;
        const encodedMessage = encodeURIComponent(messageText);

        // Abrir WhatsApp directamente en una nueva pestaña
        window.open(`https://wa.me/${MI_TELEFONO}?text=${encodedMessage}`, '_blank');
    };


    // --- GLOBAL TRANSITION HELPER ---
    const transitionToStep = (nextStep) => {
        const activeStep = document.querySelector('.step-section.active');
        if (activeStep) {
            activeStep.style.opacity = '0';
            activeStep.style.transform = 'translateY(-20px)';

            setTimeout(() => {
                activeStep.classList.remove('active');
                nextStep.classList.add('active');

                // Trigger reflow to start transition
                nextStep.offsetHeight;

                nextStep.style.opacity = '1';
                nextStep.style.transform = 'translateY(0)';
            }, 400);
        } else {
            nextStep.classList.add('active');
            nextStep.style.opacity = '1';
            nextStep.style.transform = 'translateY(0)';
        }
    };

    // Initial renders
    renderCalendar(appState.currentYear, appState.currentMonth);
    renderTimeSlots();
});
