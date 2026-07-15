var IMAGE_PATH = "../contactImages/";

var favoritesContactCount = () => {
  var counter = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite !== "") {
      counter++;
    }
  }
  return counter;
};

var emergencyContactCount = () => {
  var counter = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].emergency !== "") {
      counter++;
    }
  }
  return counter;
};

var contacts = [];

var html, currentIndex;

var validation = {
  name: /^[A-Za-z ]{2,50}$/,
  phone: /^(\+20|20)?(011|012|015|010)[0-9]{8}$/,
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
};

var counters = {
  totalCount: document.getElementById("totalCount"),
  favoritesCount: document.getElementById("favoritesCount"),
  emergencyCount: document.getElementById("emergencyCount"),
  contactCount: document.getElementById("contactsCount"),
};

var form = {
  inputs: {
    image: document.getElementById("image"),
    name: document.getElementById("Fname"),
    phone: document.getElementById("number"),
    email: document.getElementById("email"),
    address: document.getElementById("address"),
    group: document.getElementById("group"),
    notes: document.getElementById("notes"),
    favorite: document.getElementById("favorite"),
    emergency: document.getElementById("emergency"),
  },
  shortCute: {
    inputs: document.querySelectorAll(".modal-input"),
    checkboxs: document.querySelectorAll(".modal-checkbox"),
    warningMsgs: document.querySelectorAll(".warning-msg"),
  },
  msg: {
    nameMsg: document.getElementById("nameMsg"),
    phoneMsg: document.getElementById("phoneMsg"),
    emailMsg: document.getElementById("emailMsg"),
  },
  btns: {
    save: document.getElementById("addBtn"),
    cancel: document.getElementById("cancelBtn"),
    close: document.getElementById("closeBtn"),
  },
};

var groupThemes = {
  family: "family-tag",
  friends: "friends-tag",
  work: "work-tag",
  school: "school-tag",
  other: "other-tag",
};

var modal = bootstrap.Modal.getOrCreateInstance(
  document.getElementById("exampleModal"),
);

var contactImage = document.getElementById("contactImage");

var contactImagePlaceHolder = document.getElementById(
  "contactImagePlaceHolder",
);

var searchInput = document.getElementById("searchInput");

var contactsList = document.getElementById("contactsList");

var favoritesIcon = document.querySelector(".favorites-icon");

var emergencyIcon = document.querySelector(".emergency-icon");

var favoritesContactsContent = document.getElementById(
  "favoritesContactsContent",
);

var emergencyContactsContent = document.getElementById(
  "emergencyContactsContent",
);

var cardIconThemes = [
  "blue-image-place-holder",
  "red-image-place-holder",
  "yellow-image-place-holder",
  "purple-image-place-holder",
];

var emailBtnTheme = ["yellow-mail-btn", ""];

if (localStorage.getItem("contacts")) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}

function randomTheme() {
  return cardIconThemes[Math.floor(Math.random() * cardIconThemes.length)];
}

function randomEmailBtnTheme() {
  return emailBtnTheme[Math.floor(Math.random() * emailBtnTheme.length)];
}

function setAndUpdateLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function createDataObject() {
  return {
    image:
      IMAGE_PATH +
      `${form.inputs.image.files[0] ? form.inputs.image.files[0].name : ""}`,
    name: form.inputs.name.value,
    phone: form.inputs.phone.value,
    email: form.inputs.email.value,
    address: form.inputs.address.value,
    group: form.inputs.group.value,
    notes: form.inputs.notes.value,
    favorite: form.inputs.favorite.checked ? form.inputs.favorite.value : "",
    emergency: form.inputs.emergency.checked ? form.inputs.emergency.value : "",
    placeHolderTheme: randomTheme(),
    randomEmailBtnTheme: randomEmailBtnTheme(),
  };
}

function clearForm() {
  contactImage.src = "";
  contactImage.alt = "";
  contactImage.classList.add("d-none");
  contactImagePlaceHolder.classList.remove("d-none");

  form.shortCute.inputs.forEach((e) => {
    e.value = "";
    if (e.classList.contains("red-border")) {
      e.classList.remove("red-border");
      form.shortCute.warningMsgs.forEach((e) => {
        e.classList.add("d-none");
      });
    }
  });

  form.shortCute.checkboxs.forEach((e) => {
    e.checked = false;
  });

  form.inputs.group.selectedIndex = 0;
}

function validateName() {
  if (validation.name.test(form.inputs.name.value.trim())) {
    form.inputs.name.classList.remove("red-border");
    form.msg.nameMsg.classList.add("d-none");

    return { pass: true };
  } else if (form.inputs.name.value.trim() === "") {
    form.inputs.name.classList.remove("red-border");
    form.msg.nameMsg.classList.add("d-none");

    return {
      pass: false,
      msg: {
        icon: "error",
        title: "Missing Name",
        text: "Please enter a name for the contact!",
      },
    };
  } else {
    form.inputs.name.classList.add("red-border");
    form.msg.nameMsg.classList.remove("d-none");
    return {
      pass: false,
      msg: {
        icon: "error",
        title: "Invalid Name",
        text: "Name should contain only letters and spaces (2-50 characters)",
      },
    };
  }
}

function validatePhone(index) {
  if (validation.phone.test(form.inputs.phone.value.trim())) {
    form.inputs.phone.classList.remove("red-border");
    form.msg.phoneMsg.classList.add("d-none");

    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].phone === form.inputs.phone.value.trim() && i !== index) {
        return {
          pass: false,
          msg: {
            title: "Duplicate Phone Number",
            text: `A contact with this phone number already exists: ${contacts[i].name}`,
            icon: "error",
          },
        };
      }
    }

    return { pass: true };
  } else if (form.inputs.phone.value.trim() === "") {
    form.inputs.phone.classList.remove("red-border");
    form.msg.phoneMsg.classList.add("d-none");

    return {
      pass: false,
      msg: {
        icon: "error",
        title: "Missing Phone",
        text: "Please enter a phone number!",
      },
    };
  } else {
    form.inputs.phone.classList.add("red-border");
    form.msg.phoneMsg.classList.remove("d-none");

    return {
      pass: false,
      msg: {
        icon: "error",
        title: "Invalid Phone",
        text: "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)",
      },
    };
  }
}

function validateEmail() {
  if (
    validation.email.test(form.inputs.email.value.trim()) ||
    !form.inputs.email.value.trim()
  ) {
    form.inputs.email.classList.remove("red-border");
    form.msg.emailMsg.classList.add("d-none");

    return { pass: true };
  } else {
    form.inputs.email.classList.add("red-border");
    form.msg.emailMsg.classList.remove("d-none");

    return {
      pass: false,
      msg: {
        icon: "error",
        title: "Invalid Email",
        text: "Please enter a valid email address",
      },
    };
  }
}

function save() {
  var validateNameResult = validateName();
  var validatePhoneResult = validatePhone(currentIndex);
  var validateemailResult = validateEmail();
  if (
    validateNameResult.pass &&
    validatePhoneResult.pass &&
    validateemailResult.pass
  ) {
    if (currentIndex >= 0) {
      contacts.splice(currentIndex, 1, createDataObject());
      Swal.fire({
        title: "Updated!",
        text: "Contact has been updated successfully.",
        icon: "success",
        timer: 1000,
      });
    } else {
      contacts.push(createDataObject());
      Swal.fire({
        title: "Good job!",
        text: "You clicked the button!",
        icon: "success",
        timer: 1000,
      });
    }
    setAndUpdateLocalStorage();
    clearForm();
    modal.hide();
  } else {
    if (!validateNameResult.pass) {
      Swal.fire({
        title: validateNameResult.msg.title,
        text: validateNameResult.msg.text,
        icon: validateNameResult.msg.icon,
      });
    } else if (!validatePhoneResult.pass) {
      Swal.fire({
        title: validatePhoneResult.msg.title,
        text: validatePhoneResult.msg.text,
        icon: validatePhoneResult.msg.icon,
      });
    } else if (!validateemailResult.pass) {
      Swal.fire({
        title: validateemailResult.msg.title,
        text: validateemailResult.msg.text,
        icon: validateemailResult.msg.icon,
      });
    }
  }

  render();
}

function setCounters() {
  counters.totalCount.innerText = contacts.length;
  counters.contactCount.innerText = contacts.length;
  counters.favoritesCount.innerText = favoritesContactCount();
  counters.emergencyCount.innerText = emergencyContactCount();
}

function setContactPlaceholderName(index, list = contacts) {
  var text = "";
  var arr = list[index].name.trim().split(" ");

  for (var i = 0; i < arr.length; i++) {
    text += arr[i][0].toUpperCase();
  }
  return text;
}

function createContactCardHead(index, list) {
  return `
  <div class="card-head d-flex align-items-center">
                          <div class="card-image text-white position-relative">
                            ${
                              list[index].image !== IMAGE_PATH
                                ? `
                                <div class="overflow-hidden h-100">
                                <img
                              class="w-100 text-black"
                              src="${list[index].image}"
                              alt="${list[index].name}"
                            />
                                </div>
                                `
                                : `
                                  <span
                                    class="${list[index].placeHolderTheme} image-place-holder d-flex justify-content-center align-items-center fw-semibold w-100 h-100"
                                    >
                                    ${setContactPlaceholderName(index, list)}
                                    </span>
                                  `
                            }

                            <span
                              class="favorites-icon ${list[index].favorite === "" ? "d-none" : ""} rounded-circle d-flex justify-content-center align-items-center image-icon position-absolute"
                            >
                              <i class="fa-solid fa-star"></i>
                            </span>

                            <span
                              class="emergency-icon ${list[index].emergency === "" ? "d-none" : ""} rounded-circle d-flex justify-content-center align-items-center image-icon position-absolute"
                            >
                              <i class="fa-solid fa-heart-pulse"></i>
                            </span>

                          </div>
                          <div class="contact-main-info pt-1">
                            <h3 class="contact-name fw-semibold mb-1">${list[index].name}</h3>
                            <div class="d-flex align-items-center">
                              <span
                                class="contact-number-icon contact-blue-icon me-2 d-flex justify-content-center align-items-center"
                              >
                                <i class="fa-solid fa-phone"></i>
                              </span>
                              <span class="info-text-fs contact-number"
                                >${list[index].phone}</span
                              >
                            </div>
                          </div>
                        </div>
  `;
}

function createContactCardOptionalData(index, list) {
  return `
  <div class="optional-data mt-2 pt-1">
                          ${
                            list[index].email !== ""
                              ? `
                            <div class="d-flex align-items-center mb-2">
                            <span
                              class="contact-purple-icon optional-data-icon rounded-3 me-2 d-flex justify-content-center align-items-center"
                            >
                              <i class="fa-solid fa-envelope"></i>
                            </span>
                            <span class="info-text-fs contact-email"
                              >${list[index].email}</span
                            >
                          </div>
                            `
                              : ""
                          }

                          ${
                            list[index].address !== ""
                              ? `
                            <div class="d-flex align-items-center mb-2">
                            <span
                              class="contact-green-icon optional-data-icon rounded-3 me-2 d-flex justify-content-center align-items-center"
                            >
                              <i class="fa-solid fa-location-dot"></i>
                            </span>
                            <span class="info-text-fs contact-location"
                              >${list[index].address}</span
                            >
                          </div>
                            `
                              : ""
                          }

                          <div class="tags pt-1 fw-medium">
                          ${
                            list[index].group !== ""
                              ? `
                            <span class="tag px-2 ${groupThemes[list[index].group]}"
                              >${list[index].group}</span
                            >
                            `
                              : ""
                          }

                          ${
                            list[index].emergency !== ""
                              ? `
                            <span class="tag px-2 emergency-tag contact-red-btn"
                              ><i class="fa-solid fa-heart-pulse me-1"></i
                              >Emergency</span
                            >
                            `
                              : ""
                          }
                          </div>
                      </div>
  `;
}

function createContactCardLeftBtns(index, list) {
  return `
                        <div class="left-btns d-flex">
                          <a
                            href="tel:+${list[index].phone}"
                            aria-label="Call contact"
                            data-bs-toggle="tooltip"
                            title="Call"
                            class="call-Btn contact-green-icon-hover rounded-3 btn d-flex justify-content-center align-items-center"
                          >
                            <i class="fa-solid fa-phone" aria-hidden="true"></i>
                          </a>

                          ${
                            list[index].email !== ""
                              ? `
                            <a
                            href="mailto:${list[index].email}"
                            aria-label="Send email"
                            data-bs-toggle="tooltip"
                            title="Email"
                            class="${list[index].randomEmailBtnTheme} mail-Btn contact-purple-icon-hover rounded-3 btn d-flex justify-content-center align-items-center"
                          >
                            <i
                              class="fa-solid fa-envelope"
                              aria-hidden="true"
                            ></i>
                          </a>
                            `
                              : ""
                          }
                        </div>
  `;
}

function createContactCardRightBtns(index, list) {
  return `
                        <div class="right-btns d-flex">
                          <button
                            aria-label="set and unset favorite"
                            data-bs-toggle="tooltip"
                            title="Favorite"
                            type="button"
                            onclick="activeFavorite(${index})"
                            class="${list[index].favorite !== "" ? "contact-favorite-btn-active" : ""} favorite-Btn contact-favorite-btn rounded-3 btn d-flex justify-content-center align-items-center"
                          >

                            ${
                              list[index].favorite === ""
                                ? `
                                <i
                              class="fa-regular fa-star un-active-star"
                              aria-hidden="true"
                            ></i>
                              `
                                : `
                                <i
                              class="fa-solid fa-star active-star"
                              aria-hidden="true"
                            ></i>
                              `
                            }
                            
                          </button>

                          <button
                            aria-label="set and unset emergency"
                            data-bs-toggle="tooltip"
                            title="Emergency"
                            onclick="activeEmergency(${index})"
                            type="button"
                            class="${list[index].emergency !== "" ? "contact-emergency-btn-active" : ""} contact-emergency-btn rounded-3 btn d-flex justify-content-center align-items-center"
                          >
                          ${
                            list[index].emergency === ""
                              ? `
                            <i
                              class="fa-regular fa-heart in-active-heart"
                              aria-hidden="true"
                            ></i>
                            `
                              : `<i
                              class="fa-solid fa-heart-pulse active-heart"
                              aria-hidden="true"
                            ></i>`
                          }
                          </button>

                          <button
                            aria-label="Edit contact"
                            data-bs-toggle="tooltip"
                            title="Edit"
                            onclick="updateContact(${index})"
                            type="button"
                            class="edit-Btn contact-blue-btn-hover rounded-3 btn d-flex justify-content-center align-items-center"
                          >
                            <i class="fa-solid fa-pen" aria-hidden="true"></i>
                          </button>

                          <button
                            type="button"
                            aria-label="Delete contact"
                            data-bs-toggle="tooltip"
                            title="Delete"
                            onclick="deleteContact(${index})"
                            class="delete-Btn contact-red-btn-hover rounded-3 btn d-flex justify-content-center align-items-center"
                          >
                            <i class="fa-solid fa-trash" aria-hidden="true"></i>
                          </button>
                        </div>
  `;
}

function addContactCard(index, list) {
  return `
                  <div class="col-sm-6">
                    <article class="d-flex flex-column contact-card h-100 rounded-4 overflow-hidden">
                      <div class="card-content flex-grow-1 bg-white">
                        ${createContactCardHead(index, list)}
                        ${createContactCardOptionalData(index, list)}
                      </div>
                      <div class="card-foot d-flex justify-content-between">
                        ${createContactCardLeftBtns(index, list)}
                        ${createContactCardRightBtns(index, list)}
                      </div>
                    </article>
                  </div>
  `;
}

function createFavoriteContacts(index) {
  return `
                  <div class="col-md-6 col-lg-12">
                    <a href="tel:+${contacts[index].phone}" class="text-decoration-none">
                      <article
                        class="short-cut favorite-short-cut d-flex align-items-center justify-content-between"
                      >
                        <div class="d-flex align-items-center">
                          <div class="${contacts[index].image !== IMAGE_PATH ? "shadow-none" : ""} card-image flex-shrink-0 overflow-hidden text-white position-relative">
                          ${
                            contacts[index].image === IMAGE_PATH
                              ? `
                            <span
                              class="${contacts[index].placeHolderTheme} image-place-holder d-flex justify-content-center align-items-center fw-semibold w-100 h-100"
                              >${setContactPlaceholderName(index)}</span
                            >
                            `
                              : `
                            <img
                              class="card-image text-black"
                              src="${contacts[index].image}"
                              alt="${contacts[index].name}"
                            />
                            `
                          }
                          </div>
                          <div class="contact-main-info">
                            <h4
                              class="contact-name info-text-fs fw-medium mb-0"
                            >
                              ${contacts[index].name}
                            </h4>
                            <p class="contact-number m-0">${contacts[index].phone}</p>
                          </div>
                        </div>

                        <button
                          aria-label="Call contact"
                          type="button"
                          class="call-Btn contact-green-icon-hover btn d-flex justify-content-center align-items-center"
                        >
                          <i class="fa-solid fa-phone" aria-hidden="true"></i>
                        </button>
                      </article>
                    </a>
                  </div>
  `;
}

function createEmergencyContacts(index) {
  return `
                  <div class="col-md-6 col-lg-12">
                    <a href="tel:+${contacts[index].phone}" class="text-decoration-none">
                      <article
                        class="short-cut emergency-short-cut d-flex align-items-center justify-content-between"
                      >
                        <div class="d-flex align-items-center">
                          <div class="${contacts[index].image !== IMAGE_PATH ? "shadow-none" : ""} flex-shrink-0 card-image text-white position-relative">
                          ${
                            contacts[index].image === IMAGE_PATH
                              ? `
                            <span
                              class="${contacts[index].placeHolderTheme} image-place-holder d-flex justify-content-center align-items-center fw-semibold w-100 h-100"
                              >${setContactPlaceholderName(index)}</span
                            >
                            `
                              : `
                            <img
                              class="card-image text-black"
                              src="${contacts[index].image}"
                              alt="${contacts[index].name}"
                            />
                            `
                          }
                          </div>
                          <div class="contact-main-info">
                            <h4
                              class="contact-name info-text-fs fw-medium mb-0"
                            >
                              ${contacts[index].name}
                            </h4>
                            <p class="contact-number m-0">${contacts[index].phone}</p>
                          </div>
                        </div>

                        <button
                          aria-label="Call contact"
                          type="button"
                          class="call-Btn contact-red-icon-hover btn d-flex justify-content-center align-items-center"
                        >
                          <i class="fa-solid fa-phone" aria-hidden="true"></i>
                        </button>
                      </article>
                    </a>
                  </div>
  `;
}

function activeFavorite(index) {
  if (contacts[index].favorite === "") {
    contacts[index].favorite = "favorite";
  } else {
    contacts[index].favorite = "";
  }
  setAndUpdateLocalStorage();
  render();
}

function activeEmergency(index) {
  if (contacts[index].emergency === "") {
    contacts[index].emergency = "emergency";
  } else {
    contacts[index].emergency = "";
  }
  setAndUpdateLocalStorage();
  render();
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contacts[index].name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    cancelButtonColor: "#6b7280",
    confirmButtonColor: "#dc2626",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      setAndUpdateLocalStorage();
      render();
      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success",
        timer: 1000,
      });
    }
  });
}

function updateContact(index) {
  if (contacts[index].image !== IMAGE_PATH) {
    contactImage.src = contacts[index].image;
    contactImage.alt = contacts[index].name;
    contactImage.classList.remove("d-none");
    contactImagePlaceHolder.classList.add("d-none");
  }
  form.inputs.name.value = contacts[index].name;
  form.inputs.phone.value = contacts[index].phone;
  form.inputs.email.value = contacts[index].email;
  form.inputs.address.value = contacts[index].address;
  form.inputs.group.value = contacts[index].group;
  form.inputs.notes.value = contacts[index].notes;
  form.inputs.favorite.checked = contacts[index].favorite !== "" ? true : false;
  form.inputs.emergency.checked =
    contacts[index].emergency !== "" ? true : false;
  modal.show();
  currentIndex = index;
}

function search() {
  var list = [];

  for (var i = 0; i < contacts.length; i++) {
    if (
      contacts[i].name
        .toLowerCase()
        .trim()
        .includes(searchInput.value.toLowerCase().trim())
    ) {
      list.push(contacts[i]);
    } else if (contacts[i].phone.includes(searchInput.value.trim())) {
      list.push(contacts[i]);
    } else if (
      contacts[i].email
        .toLowerCase()
        .trim()
        .includes(searchInput.value.toLowerCase().trim())
    ) {
      list.push(contacts[i]);
    }
  }

  if (list.length) render(list);
  else render([]);
}

function addShortCute() {
  var favoriteContacts = "";
  var emergencyContacts = "";
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite !== "") {
      favoriteContacts += createFavoriteContacts(i);
    }
    if (contacts[i].emergency !== "") {
      emergencyContacts += createEmergencyContacts(i);
    }
  }
  if (favoriteContacts === "") {
    favoritesContactsContent.innerHTML = `
                <div id="favoritesPlaceHolder" class="place-holder text-center">
                  <p class="mb-0">No favorites yet</p>
                </div>
    `;
  } else {
    favoritesContactsContent.innerHTML = favoriteContacts;
  }

  if (emergencyContacts === "") {
    emergencyContactsContent.innerHTML = `
                <div id="favoritesPlaceHolder" class="place-holder text-center">
                  <p class="mb-0">No emergency contacts</p>
                </div>
    `;
  } else {
    emergencyContactsContent.innerHTML = emergencyContacts;
  }
}

function render(list = contacts) {
  setCounters();
  html = "";
  if (list.length) {
    for (var i = 0; i < list.length; i++) {
      html += addContactCard(i, list);
    }
  } else {
    html = `
              <div
                id="contactPlaceHolder"
                class="contact-place-holder text-center"
              >
                <span
                  class="mx-auto rounded-4 mb-3 d-flex justify-content-center align-items-center"
                >
                  <i class="fa-solid fa-address-book" aria-hidden="true"></i>
                </span>
                <p class="mb-1 fw-medium">No contacts found</p>
                <p class="guid-text mb-0">Click "Add Contact" to get started</p>
              </div>
    `;
  }

  contactsList.innerHTML = html;
  addShortCute();
}

render();
