// Page for one pet: /pet.html?id=5
const petId = Number(getQueryParam('id'));

const recordForm = document.getElementById('record-form');

async function loadPet() {
  // There is no GET /pets/:id route, so we load the user's pets and pick this one.
  // The backend only returns the logged-in user's pets, so another user's id is never found.
  const data = await api('GET', '/pets');
  const pet = data.pets.find((p) => p.id === petId);

  if (!pet) {
    document.getElementById('pet-name').textContent = 'Pet not found';
    document.getElementById('records-card').classList.add('hidden');
    return false;
  }

  document.title = pet.name + ' - PetCare';
  document.getElementById('pet-name').textContent = pet.name;
  const details = [pet.species, pet.breed, pet.age !== null ? formatAge(pet.age) : null]
    .filter((value) => value)
    .join(' · ');
  document.getElementById('pet-details').textContent = details;
  return true;
}

// ---------- Medical records ----------

async function loadRecords() {
  const data = await api('GET', '/records/pet/' + petId);
  const list = document.getElementById('record-list');
  list.innerHTML = '';

  if (data.records.length === 0) {
    list.appendChild(createElement('li', 'No medical records yet.', 'empty'));
    return;
  }

  for (const record of data.records) {
    const item = createElement('li', null, 'dated');
    item.appendChild(createStamp(record.record_date));

    const text = createElement('div');
    text.appendChild(createElement('div', record.record_type, 'title'));
    if (record.details) text.appendChild(createElement('div', record.details, 'detail'));
    item.appendChild(text);

    const actions = createElement('div', null, 'form-actions');
    actions.appendChild(createButton('Edit', 'button-quiet button-small', () => editRecord(record)));
    actions.appendChild(createButton('Delete', 'button-danger button-small', () => deleteRecord(record)));
    item.appendChild(actions);
    list.appendChild(item);
  }
}

function editRecord(record) {
  document.getElementById('record-id').value = record.id;
  document.getElementById('record-type').value = record.record_type;
  document.getElementById('record-date').value = record.record_date;
  document.getElementById('record-details').value = record.details || '';
  document.getElementById('record-save').textContent = 'Save record';
  document.getElementById('record-cancel').classList.remove('hidden');
}

function resetRecordForm() {
  recordForm.reset();
  document.getElementById('record-id').value = '';
  document.getElementById('record-save').textContent = 'Add record';
  document.getElementById('record-cancel').classList.add('hidden');
}

async function deleteRecord(record) {
  if (!confirm('Delete this ' + record.record_type + ' record?')) return;
  try {
    await api('DELETE', '/records/' + record.id);
    showMessage('message', 'Record deleted', 'success');
    await loadRecords();
  } catch (err) {
    showMessage('message', err.message, 'error');
  }
}

recordForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.getElementById('record-id').value;
  const record = {
    pet_id: petId,
    record_type: document.getElementById('record-type').value.trim(),
    record_date: document.getElementById('record-date').value,
    details: valueOrNull(document.getElementById('record-details'))
  };

  if (record.record_type === '' || record.record_date === '') {
    showMessage('message', 'A record needs a type and a date.', 'error');
    return;
  }

  try {
    if (id) {
      await api('PUT', '/records/' + id, record);
      showMessage('message', 'Record updated', 'success');
    } else {
      await api('POST', '/records', record);
      showMessage('message', 'Record added', 'success');
    }
    resetRecordForm();
    await loadRecords();
  } catch (err) {
    showMessage('message', err.message, 'error');
  }
});

document.getElementById('record-cancel').addEventListener('click', resetRecordForm);

// ---------- Start ----------

async function start() {
  await requireLogin();
  const found = await loadPet();
  if (found) {
    await loadRecords();
  }
}

start().catch((err) => showMessage('message', err.message, 'error'));
