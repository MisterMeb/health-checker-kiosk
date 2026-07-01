// Replace this with your actual Google Apps Script Web App URL after deploying
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzPYyMm70GdGhuw7K4ErQx-FDhLfEoAbqGPcHzcQqIw9cTY1t4KhmN2UuY8-M0c9TVr/exec";

document.getElementById('bmiForm').addEventListener('submit', function(e) {
    e.preventDefault();

    // 1. Gather form elements and fields
    const nameInput = document.getElementById('name');
    const ageInput = document.getElementById('age');
    const sexInput = document.getElementById('sex');
    const weightInput = document.getElementById('weight');
    const heightInput = document.getElementById('height');
    const submitBtn = document.getElementById('submitBtn');

    const fields = [nameInput, ageInput, sexInput, weightInput, heightInput];
    let isFormValid = true;

    // 2. LOOP: Iterate through required fields to check validity
    fields.forEach(field => {
        if (!field.value.trim()) {
            isFormValid = false;
            field.style.borderColor = 'red'; // Visual feedback for missing field
        } else {
            field.style.borderColor = ''; // Reset border if valid
        }
    });

    // Parse values for calculations
    const name = nameInput.value.trim();
    const age = parseInt(ageInput.value);
    const sex = sexInput.value;
    const weight = parseFloat(weightInput.value);
    const heightCm = parseFloat(heightInput.value);

    // 3. IF-ELSE: Deep validation checking for ranges and numbers
    if (!isFormValid) {
        alert('Please fill out all fields.');
        return;
    } else if (isNaN(age) || age < 1 || age > 120) {
        alert('Please enter a realistic age between 1 and 120.');
        return;
    } else if (isNaN(weight) || weight <= 0 || isNaN(heightCm) || heightCm <= 0) {
        alert('Weight and Height must be positive numbers.');
        return;
    }

    // 4. Calculate BMI
    const heightM = heightCm / 100;
    const bmi = +(weight / (heightM * heightM)).toFixed(1);

    let category = '';
    let message = '';
    let color = '';

    // 5. SWITCH-CASE: Determine classification, message, and styles
    switch (true) {
        case (bmi < 18.5):
            category = 'Underweight';
            color = '#5DADE2'; // Light Blue
            message = 'Consider a balanced, calorie-sufficient diet and consulting a nutritionist.';
            break;
        case (bmi >= 18.5 && bmi < 25):
            category = 'Normal';
            color = '#58D68D'; // Green
            message = 'Great job! Keep up your healthy lifestyle and active habits.';
            break;
        case (bmi >= 25 && bmi < 30):
            category = 'Overweight';
            color = '#F5B041'; // Orange
            message = 'Consider increasing daily physical activity and adopting mindful eating habits.';
            break;
        default:
            category = 'Obese';
            color = '#EC7063'; // Coral/Red
            message = 'We highly recommend consulting a healthcare provider or your campus wellness clinic for guidance.';
    }

    // 6. Display the Output Card
    showResult(name, bmi, category, message, color);

    // 7. Data Storage: Send data to Google Sheet backend
    submitBtn.disabled = true;
    submitBtn.innerText = "Saving Data...";

    recordSubmission({ name, age, sex, weight, heightCm, bmi, category })
        .then(() => {
            submitBtn.innerText = "Check My BMI";
            submitBtn.disabled = false;
        })
        .catch(err => {
            console.error("Error saving data:", err);
            submitBtn.innerText = "Check My BMI";
            submitBtn.disabled = false;
        });
});

// Function to dynamically build and display the result card
function showResult(name, bmi, category, message, color) {
    const resultCard = document.getElementById('resultCard');
    resultCard.classList.remove('hidden');
    resultCard.style.backgroundColor = color;

    resultCard.innerHTML = `
        <h2>Results for ${name}</h2>
        <p>Your calculated BMI is:</p>
        <div class="bmi-badge">${bmi}</div>
        <h3>Classification: ${category}</h3>
        <p style="margin-top: 1rem; line-height: 1.4;">${message}</p>
    `;
}

// Function sending a POST payload to the Google Apps Script Web App
async function recordSubmission(data) {
    try {
        // We look for a standard text/plain or no-cors posture depending on your GAS setup
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Solves typical cross-origin blocks for basic GAS targets
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        console.log("Record submitted successfully!");
    } catch (error) {
        throw error;
    }
}