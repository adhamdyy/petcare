async function loadDashboard(user) {
  const month = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  document.getElementById('subtitle').textContent = user.username + ' · ' + month;

  const petData = await api('GET', '/pets');
  const appointmentData = await api('GET', '/appointments');
  const pets = petData.pets;
  const appointments = appointmentData.appointments;

  const petNames = {};
  for (const pet of pets) petNames[pet.id] = pet.name;

  const today = todayString();

  // Dates are stored as YYYY-MM-DD text, so comparing them as strings gives the right order.
  const upcoming = appointments
    .filter((a) => a.status === 'scheduled' && a.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  document.getElementById('stat-pets').textContent = pets.length;
  document.getElementById('stat-upcoming').textContent = upcoming.length;
  document.getElementById('stat-completed').textContent =
    appointments.filter((a) => a.status === 'completed').length;
  document.getElementById('stat-cancelled').textContent =
    appointments.filter((a) => a.status === 'cancelled').length;

  const upcomingList = document.getElementById('upcoming-list');
  if (upcoming.length === 0) {
    upcomingList.appendChild(createElement('li', 'No upcoming appointments.', 'empty'));
  }
  for (const appointment of upcoming.slice(0, 5)) {
    const item = createElement('li', null, 'dated');
    item.appendChild(createStamp(appointment.date));
    const text = createElement('div');
    text.appendChild(createElement('span', appointment.type, 'title'));
    text.appendChild(createElement('span', ' · ' + petNames[appointment.pet_id], 'detail'));
    item.appendChild(text);
    upcomingList.appendChild(item);
  }

  const petList = document.getElementById('pet-list');
  if (pets.length === 0) {
    petList.appendChild(createElement('li', 'You have not added any pets yet.', 'empty'));
  }
  for (const pet of pets) {
    const item = createElement('li');
    const link = createElement('a', pet.name);
    link.href = '/pet.html?id=' + pet.id;
    item.appendChild(link);
    if (pet.species) item.appendChild(createElement('div', pet.species, 'muted'));
    petList.appendChild(item);
  }
}

requireLogin().then(loadDashboard).catch((err) => showMessage('message', err.message, 'error'));
