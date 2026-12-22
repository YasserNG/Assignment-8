var photoInput = document.getElementById('photoInput')
var fullNameInput = document.getElementById('fullName')
var phoneNumberInput = document.getElementById('phoneNumber')
var emailAddressInput = document.getElementById('emailAddress')
var addressInput = document.getElementById('address')
var groupInput = document.getElementById('group')
var notesInput = document.getElementById('notes')
var isFavoriteInput = document.getElementById('isFavorite')
var isEmergencyInput = document.getElementById('isEmergency')

var photoPreview = document.querySelector('.contact-photo-preview')

var displayedCount = document.getElementById('contactsCount')
var favoritesCount = document.getElementById('favoritesCount')
var emergencyCount = document.getElementById('emergencyCount')
var totalContacts = document.getElementById('totalContacts')
// Adding .innerHTML here would only store its current value, not the element

var saveContactBtn = document.getElementById('saveContactBtn')
var updateContactBtn = document.getElementById('updateContactBtn')
var cancelContactBtn = document.getElementById('cancelContactBtn')
var searchBar = document.getElementById('searchInput')

saveContactBtn.addEventListener('click', saveContact)
updateContactBtn.addEventListener('click', updateContact)
// cancelContactBtn.addEventListener('click', resetInputs)
document.getElementById('addContactModal').addEventListener('hidden.bs.modal', resetInputs)
// Runs resetInputs() whenever the Bootstrap modal finishes closing, regardless of how it was closed.
// cancel, X, esc key or clicking off
searchBar.addEventListener('input', displayContact)
photoInput.addEventListener('change', previewPhoto)

var globalIndex
var allContacts = []

if (localStorage.getItem('allContacts') != null) {
    allContacts = JSON.parse(localStorage.getItem('allContacts'))
}

displayContact()
displayFavorite()
displayEmergency()

function saveContact() {

    if (validateContact(fullNameInput) && validateContact(phoneNumberInput) && validateContact(emailAddressInput)) {

        if (checkDuplicateNumber(-1)) {
            return
        }

        var contact = {
            photo: photoInput.files[0] ? `images/${photoInput.files[0].name}` : '',
            name: fullNameInput.value,
            phone: phoneNumberInput.value,
            email: emailAddressInput.value,
            address: addressInput.value,
            group: groupInput.value,
            notes: notesInput.value,
            favorite: isFavoriteInput.checked,
            emergency: isEmergencyInput.checked
        }

        allContacts.push(contact)

        localStorage.setItem('allContacts', JSON.stringify(allContacts))

        displayContact()
        displayFavorite()
        displayEmergency()

        resetInputs()

        var addModal = document.getElementById('addContactModal')
        bootstrap.Modal.getInstance(addModal).hide()
        // Access Bootstrap's Modal component, retrieve the existing modal instance
        // associated with our HTML element, and close it using hide().

        Swal.fire({
            icon: 'success',
            title: 'Contact Added',
            timer: 1500,
            showConfirmButton: false
        })

    } else if (fullNameInput.value.trim() === '' || phoneNumberInput.value.trim() === '' || emailAddressInput.value.trim() === '') {

        Swal.fire({
            icon: 'warning',
            title: 'Missing Information',
            text: 'Please fill in all required fields'
        })

    } else {

        Swal.fire({
            icon: 'error',
            title: 'Invalid Input',
            text: 'Please enter valid contact information'
        })
    }
}

function displayContact() {

    var contactsBox = ''
    var dispCount = 0

    for (var i = 0; i < allContacts.length; i++) {

        if (allContacts[i].name.toLowerCase().includes(searchBar.value.toLowerCase())
            || allContacts[i].phone.toLowerCase().includes(searchBar.value.toLowerCase())
            || allContacts[i].email.toLowerCase().includes(searchBar.value.toLowerCase())) {

            contactsBox += `
            <div class="col-md-6">
            <div class="contact-card">
                <div class="contact-header">
                <div class="contact-avatar bg-danger ${allContacts[i].favorite ? 'favorite' : ''} ${allContacts[i].emergency ? 'emergency' : ''}">
                    ${allContacts[i].photo ? `<img src="${allContacts[i].photo}" alt="">` : getInitials(allContacts[i].name)}
                </div>
                <div class="contact-info">
                    <h4>${allContacts[i].name}</h4>
                </div>
                </div>
                <div class="contact-details">
                <div class="contact-detail phone">
                    <i class="fas fa-phone"></i>
                    <span>${allContacts[i].phone}</span>
                </div>
                <div class="contact-detail email">
                    <i class="fas fa-envelope"></i>
                    <span>${allContacts[i].email}</span>
                </div>
                <div class="contact-detail address">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${allContacts[i].address}</span>
                </div>
                </div>
                <div class="contact-tags">
                    <span class="tag ${allContacts[i].group}">${allContacts[i].group}</span>
                    ${allContacts[i].emergency ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>' : ''}
                </div>
                <div class="contact-actions">
                <a href="tel:${allContacts[i].phone}" class="contact-action call text-decoration-none" title="Call">
                    <i class="fas fa-phone"></i>
                </a>
                <a href="mailto:${allContacts[i].email}" class="contact-action email text-decoration-none" title="Email">
                    <i class="fas fa-envelope"></i>
                </a>
                <button onclick="toggleFavorite(${i})" class="contact-action favorite ${allContacts[i].favorite ? 'active' : ''}" title="Favorite">
                    <i class="${allContacts[i].favorite ? 'fas' : 'far'} fa-star"></i>
                </button>
                <button onclick="toggleEmergency(${i})" class="contact-action emergency ${allContacts[i].emergency ? 'active' : ''}" title="Emergency">
                    <i class="${allContacts[i].emergency ? 'fas' : 'far'} fa-heart"></i>
                </button>
                <button onclick="setFormForUpdate(${i})" data-bs-toggle="modal" data-bs-target="#addContactModal"
                    class="contact-action" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteContact(${i})" class="contact-action delete" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
                </div>
            </div>
            </div>`

            dispCount++
        }
    }

    if (dispCount === 0) {
        contactsBox = `
            <div class="text-center text-muted py-5 mt-5">
                <i class="fas fa-address-book fa-3x mb-4 opacity-25"></i>
                <h5>No contacts found</h5>
            <p>Click "Add Contact" to get started</p>
            </div>`
    }

    document.getElementById('rowData').innerHTML = contactsBox
    displayedCount.innerHTML = dispCount

    // favoritesCount.innerHTML = allContacts.filter(arrObject => arrObject.favorite).length
    // emergencyCount.innerHTML = allContacts.filter(arrObject => arrObject.emergency).length
    // The parameter can be named anything ie 'arrObject' , but .favorite and .emergency must match the object's property name.
    totalContacts.innerHTML = allContacts.length
}

function resetInputs() {
    photoPreview.innerHTML = '<i class="fas fa-user"></i>'

    photoInput.value = null
    fullNameInput.value = null
    phoneNumberInput.value = null
    emailAddressInput.value = null
    addressInput.value = null
    groupInput.value = ''
    notesInput.value = null
    isFavoriteInput.checked = false
    isEmergencyInput.checked = false

    saveContactBtn.classList.remove('d-none')
    updateContactBtn.classList.add('d-none')

    fullNameInput.classList.remove('is-valid', 'is-invalid')
    phoneNumberInput.classList.remove('is-valid', 'is-invalid')
    emailAddressInput.classList.remove('is-valid', 'is-invalid')

    fullNameInput.nextElementSibling.classList.replace('d-block', 'd-none')
    phoneNumberInput.nextElementSibling.classList.replace('d-block', 'd-none')
    emailAddressInput.nextElementSibling.classList.replace('d-block', 'd-none')
}

function deleteContact(index) {

    Swal.fire({
        title: 'Delete Contact?',
        text: `Are you sure you want to delete ${allContacts[index].name}? This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#b91c1c',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!'
    }).then(function (result) {
        // Swal.fire() returns a Promise representing the user's future response.
        // .then() runs the callback function once that Promise is resolved.
        // result.isConfirmed is a SweetAlert2 boolean indicating whether the user confirmed.

        if (result.isConfirmed) {

            allContacts.splice(index, 1)

            localStorage.setItem('allContacts', JSON.stringify(allContacts))

            displayContact()
            displayFavorite()
            displayEmergency()

            Swal.fire({
                title: 'Deleted!',
                text: 'Contact has been deleted.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            })
        }
    })
}

function setFormForUpdate(index) {

    photoInput.value = null

    photoPreview.innerHTML = allContacts[index].photo ? `<img src="${allContacts[index].photo}" alt="">` : getInitials(allContacts[index].name)

    fullNameInput.value = allContacts[index].name
    phoneNumberInput.value = allContacts[index].phone
    emailAddressInput.value = allContacts[index].email
    addressInput.value = allContacts[index].address
    groupInput.value = allContacts[index].group
    notesInput.value = allContacts[index].notes
    isFavoriteInput.checked = allContacts[index].favorite
    isEmergencyInput.checked = allContacts[index].emergency

    globalIndex = index

    saveContactBtn.classList.add('d-none')
    updateContactBtn.classList.remove('d-none')
}

function updateContact() {

    if (validateContact(fullNameInput) && validateContact(phoneNumberInput) && validateContact(emailAddressInput)) {

        if (checkDuplicateNumber(globalIndex)) {
            return
        }

        var contact = {
            photo: photoInput.files[0] ? `images/${photoInput.files[0].name}` : allContacts[globalIndex].photo,
            name: fullNameInput.value,
            phone: phoneNumberInput.value,
            email: emailAddressInput.value,
            address: addressInput.value,
            group: groupInput.value,
            notes: notesInput.value,
            favorite: isFavoriteInput.checked,
            emergency: isEmergencyInput.checked
        }

        // allContacts.splice(globalIndex, 1, contact)
        allContacts[globalIndex] = contact

        localStorage.setItem('allContacts', JSON.stringify(allContacts))

        displayContact()
        displayFavorite()
        displayEmergency()

        resetInputs()

        var addModal = document.getElementById('addContactModal')
        bootstrap.Modal.getInstance(addModal).hide()
        // Access Bootstrap's Modal component, retrieve the existing modal instance
        // associated with our HTML element, and close it using hide().

        Swal.fire({
            icon: 'success',
            title: 'Contact Updated',
            timer: 1500,
            showConfirmButton: false
        })

    } else if (fullNameInput.value.trim() === '' || phoneNumberInput.value.trim() === '' || emailAddressInput.value.trim() === '') {

        Swal.fire({
            icon: 'warning',
            title: 'Missing Information',
            text: 'Please fill in all required fields'
        })

    } else {

        Swal.fire({
            icon: 'error',
            title: 'Invalid Input',
            text: 'Please enter valid contact information'
        })
    }
}

function toggleFavorite(index) {
    if (allContacts[index].favorite) {
        allContacts[index].favorite = false
    }
    else {
        allContacts[index].favorite = true
    }
    localStorage.setItem('allContacts', JSON.stringify(allContacts))
    displayContact()
    displayFavorite()
    displayEmergency()
}

function toggleEmergency(index) {
    if (allContacts[index].emergency) {
        allContacts[index].emergency = false
    }
    else {
        allContacts[index].emergency = true
    }
    localStorage.setItem('allContacts', JSON.stringify(allContacts))
    displayContact()
    displayFavorite()
    displayEmergency()
}

function displayFavorite() {

    var favBox = ''
    var favCount = 0

    for (var i = 0; i < allContacts.length; i++) {

        if (allContacts[i].favorite) {

            favBox += `
              <div class="sidebar-contact-card">
                <div class="sidebar-contact-avatar" style="background: #3b82f6">
                  ${allContacts[i].photo ? `<img src="${allContacts[i].photo}" alt="">` : getInitials(allContacts[i].name)}
                </div>
                <div class="sidebar-contact-info">
                  <h5>${allContacts[i].name}</h5>
                  <p>${allContacts[i].phone}</p>
                </div>
              <a href="tel:${allContacts[i].phone}" class="sidebar-call-btn favorites-call text-decoration-none" title="Call">                    <i class="fas fa-phone"></i>
                </a>
              </div>`

            favCount++
        }
    }

    if (favCount === 0) {
        favBox = `<p class="empty-state">No favorites yet</p>`
    }

    document.getElementById('favoritesList').innerHTML = favBox
    favoritesCount.innerHTML = favCount
}

function displayEmergency() {

    var emergencyBox = ''
    var emgCount = 0

    for (var i = 0; i < allContacts.length; i++) {

        if (allContacts[i].emergency) {

            emergencyBox += `
              <div class="sidebar-contact-card">
                <div class="sidebar-contact-avatar" style="background: #f63b3b">
                  ${allContacts[i].photo ? `<img src="${allContacts[i].photo}" alt="">` : getInitials(allContacts[i].name)}
                </div>
                <div class="sidebar-contact-info">
                  <h5>${allContacts[i].name}</h5>
                  <p>${allContacts[i].phone}</p>
                </div>
              <a href="tel:${allContacts[i].phone}" class="sidebar-call-btn emergency-call text-decoration-none" title="Call">                    <i class="fas fa-phone"></i>
                </a>
              </div>`

            emgCount++
        }
    }

    if (emgCount === 0) {
        emergencyBox = `<p class="empty-state">No emergency contacts</p>`
    }

    document.getElementById('emergencyList').innerHTML = emergencyBox
    emergencyCount.innerHTML = emgCount
}

function validateContact(inputElement) {

    var userInput = inputElement.value.trim()
    var regexKey = inputElement.id

    var regex = {
        fullName: /^[A-Za-z ]{2,50}$/,
        phoneNumber: /^01[0125][0-9]{8}$/,
        emailAddress: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    }

    if (regex[regexKey].test(userInput)) {

        inputElement.classList.add('is-valid')
        inputElement.classList.remove('is-invalid')

        inputElement.nextElementSibling.classList.replace('d-block', 'd-none')

        return true

    } else {

        inputElement.classList.add('is-invalid')
        inputElement.classList.remove('is-valid')

        inputElement.nextElementSibling.classList.replace('d-none', 'd-block')

        return false

    }
}

function getInitials(name) {

    var words = name.trim().split(' ')
    // Removes surrounding spaces and splits the name into an array of words.
    var initials = words[0][0]
    // Gets the first character of the first word.

    if (words.length > 1) {
        // Checks whether the name contains more than one word.

        initials += words[words.length - 1][0]
        // Gets the first character of the last word and adds it to initials.
    }

    return initials.toUpperCase()
}

function checkDuplicateNumber(Index) {

    for (var i = 0; i < allContacts.length; i++) {

        if (allContacts[i].phone === phoneNumberInput.value && i !== Index) {

            Swal.fire({
                icon: 'error',
                title: 'Duplicate Phone Number',
                text: `A contact with this phone number already exists: ${allContacts[i].name}`
            })

            return true
        }
    }

    return false
}

function previewPhoto() {

    if (photoInput.files[0]) {
        photoPreview.innerHTML = `<img src="images/${photoInput.files[0].name}" alt="">`
    }
}