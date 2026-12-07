// Josh Shears


const form = document.getElementById("contact-form");
const successMessage = document.getElementById("contact-success");


const rules = {
  "contact-name": (value) => {
    if (value === "") return "Enter your full name.";
    if (value.length < 2) return "Your name must be at least 2 characters.";
    return "";
  },
  "contact-email": (value) => {
    if (value === "") return "Enter your email address.";
    return "";
  },
  "contact-topic": (value) => {
    if (value === "") return "Choose a topic.";
    return "";
  },
  // Number in range
  "contact-sols": (value) => {
    if (value === "") return "Enter a number of sols.";
    const number = Number(value);
    if (!Number.isInteger(number)) return "Enter a whole number.";
    if (number < 1 || number > 7) return "Enter a number from 1 to 7.";
    return "";
  },
  "contact-message": (value) => {
    if (value === "") return "Enter a message.";
    if (value.length < 10) return "Your message must be at least 10 characters.";
    return "";
  },
  // Specific value
  "contact-check": (value) => {
    if (value === "") return "Answer the question.";
    if (value.toLowerCase() !== "mars") return "That is not the Red Planet. Try again.";
    return "";
  },
};

function showError(id, message) {
  const field = document.getElementById(id);
  const group = field.closest(".field-group");
  document.getElementById(`${id}-error`).textContent = message;
  group.classList.toggle("invalid", message !== "");
}

function validateField(id) {
  const value = document.getElementById(id).value.trim();
  const message = rules[id](value);
  showError(id, message);
  return message === "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  successMessage.hidden = true;

  let firstInvalid = null;
  for (const id of Object.keys(rules)) {
    if (!validateField(id) && firstInvalid === null) {
      firstInvalid = id;
    }
  }

  if (firstInvalid !== null) {
    document.getElementById(firstInvalid).focus();
    return;
  }

  successMessage.textContent = "Message sent. Thanks for contacting Mars Weather Station.";
  successMessage.hidden = false;
  form.reset();
});

for (const id of Object.keys(rules)) {
  document.getElementById(id).addEventListener("input", () => showError(id, ""));
}
