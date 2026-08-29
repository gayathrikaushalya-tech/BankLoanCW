// ==========================================
// LOAN.JS
// BANK LOAN SYSTEM
// ==========================================


// ==========================================
// CALCULATE EMI
// ==========================================

function calculateEMI() {

    const amountElement =
        document.getElementById("loanAmount");

    const interestElement =
        document.getElementById("interestRate");

    const tenureElement =
        document.getElementById("loanTenure");

    const emiElement =
        document.getElementById("emi");


    if (
        !amountElement ||
        !interestElement ||
        !tenureElement ||
        !emiElement
    ) {

        return;
    }


    const principal =
        parseFloat(
            amountElement.value
        );


    const annualInterest =
        parseFloat(
            interestElement.value
        );


    const years =
        parseFloat(
            tenureElement.value
        );


    if (
        isNaN(principal) ||
        isNaN(annualInterest) ||
        isNaN(years) ||
        principal <= 0 ||
        annualInterest < 0 ||
        years <= 0
    ) {

        emiElement.value = "";

        updateEMIDisplay();

        return;
    }


    const monthlyInterest =
        annualInterest / 12 / 100;


    const numberOfMonths =
        years * 12;


    let emi;


    if (monthlyInterest === 0) {

        emi =
            principal /
            numberOfMonths;

    } else {

        const power =
            Math.pow(
                1 + monthlyInterest,
                numberOfMonths
            );


        emi =
            principal *
            monthlyInterest *
            power /
            (power - 1);
    }


    emiElement.value =
        emi.toFixed(2);


    updateEMIDisplay();
}


// ==========================================
// UPDATE EMI DISPLAY
// ==========================================

function updateEMIDisplay() {

    const emi =
        document.getElementById("emi");

    const emiDisplay =
        document.getElementById(
            "emiDisplay"
        );


    if (!emiDisplay || !emi) {
        return;
    }


    const value =
        Number(
            emi.value || 0
        );


    emiDisplay.textContent =
        value.toLocaleString(
            "en-LK",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );
}


// ==========================================
// SUBMIT LOAN APPLICATION
// ==========================================
async function submitLoanApplication() {

    const user =
        getUser();

        console.log("LOGGED IN USER:", user);

console.log(
    "USER ID:",
    user?.userId
);

console.log(
    "CUSTOMER ID:",
    user?.customerId
);


    if (!user) {

        alert(
            "Please login before applying for a loan."
        );

        window.location.href =
            "index.html";

        return;
    }


    const fullName =
        getInputValue("fullName");


    const panCard =
        getInputValue("panCard");


    const dateOfBirth =
        getInputValue("dateOfBirth");


    const email =
        getInputValue("email");


    const phone =
        getInputValue("phone");


    const address =
        getInputValue("address");


    const city =
        getInputValue("city");


    const state =
        getInputValue("state");


    const zipCode =
        getInputValue("zipCode");


    const annualIncome =
        getInputValue("annualIncome");


    const employmentStatus =
        getInputValue("employmentStatus");


    const creditScore =
        getInputValue("creditScore");


    const assets =
        getInputValue("assets");


    const loanAmount =
        getInputValue("loanAmount");


    const emi =
        getInputValue("emi");


    const bankName =
        getInputValue("bankName");


    const applicationStatus =
        getInputValue(
            "applicationStatus"
        ) || "New";


    // ======================================
    // REQUIRED VALIDATION
    // ======================================

    if (
        !fullName ||
        !panCard ||
        !dateOfBirth ||
        !email ||
        !phone ||
        !address ||
        !city ||
        !state ||
        !zipCode ||
        !annualIncome ||
        !employmentStatus ||
        !creditScore ||
        !loanAmount
    ) {

        alert(
            "Please fill all required fields."
        );

        return;
    }


    // ======================================
    // NUMBER VALIDATION
    // ======================================

    const annualIncomeNumber =
        parseFloat(
            annualIncome
        );


    const creditScoreNumber =
        parseInt(
            creditScore,
            10
        );


    const loanAmountNumber =
        parseFloat(
            loanAmount
        );


    const emiNumber =
        parseFloat(
            emi
        ) || 0;


    if (
        isNaN(annualIncomeNumber) ||
        annualIncomeNumber < 0
    ) {

        alert(
            "Please enter a valid annual income."
        );

        return;
    }


    if (
        isNaN(creditScoreNumber) ||
        creditScoreNumber < 0
    ) {

        alert(
            "Please enter a valid credit score."
        );

        return;
    }


    if (
        isNaN(loanAmountNumber) ||
        loanAmountNumber <= 0
    ) {

        alert(
            "Please enter a valid loan amount."
        );

        return;
    }


    // ======================================
    // DATE VALIDATION
    // ======================================

    const dobDate =
        new Date(
            dateOfBirth
        );


    if (
        isNaN(
            dobDate.getTime()
        )
    ) {

        alert(
            "Please enter a valid date of birth."
        );

        return;
    }


    // ======================================
    // CUSTOMER ID
    // ======================================

    const customerId =
        Number(
            user.userId ||
            user.customerId ||
            0
        );


    // ======================================
    // REQUEST BODY
    // ======================================

    const body = {

        applicantID: 0,

        fullName:
            fullName,

        applicationStatus:
            applicationStatus,

        panCard:
            panCard,

        dateOfBirth:
            dobDate.toISOString(),

        email:
            email,

      phone:
    phone,

customerPhone:
    phone,

customerPhoneNumber:
    phone,

phoneNumber:
    phone,

        address:
            address,

        city:
            city,

        state:
            state,

        zipCode:
            zipCode,

        annualIncome:
            annualIncomeNumber,

        employmentStatus:
            employmentStatus,

        creditScore:
            creditScoreNumber,

        assets:
            assets,

        dateApplied:
            new Date().toISOString(),

        loans: [

            {

                loanID: 0,

                applicantID: 0,

                bankName:
                    bankName ||
                    "Sampath Bank",

                loanAmount:
                    loanAmountNumber,

                emi:
                    emiNumber

            }

        ],

        customerId:
            customerId

    };


    console.log(
        "LOAN APPLICATION REQUEST:",
        body
    );


    try {

        const response =
            await fetch(
                `${API_BASE}/AddNewApplication`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(body)
                }
            );


        const text =
            await response.text();


        let data;


        try {

            data =
                JSON.parse(text);

        } catch {

            data = {
                message: text
            };
        }


        console.log(
            "LOAN APPLICATION RESPONSE:",
            data
        );


      if (
    response.ok &&
    data.result
) {

    // ======================================
    // SAVE PHONE LOCALLY AS FALLBACK
    // ======================================

    const returnedApplicantID =
        data.data?.applicantID ||
        data.data?.ApplicantID ||
        data.applicantID ||
        data.data?.id ||
        null;


    const customerId =
        Number(
            user.userId ||
            user.customerId ||
            0
        );


    // Save customer phone
    if (phone && customerId) {

        localStorage.setItem(
            "customerPhone_" + customerId,
            phone
        );
    }


   
    if (
        phone &&
        returnedApplicantID
    ) {

        localStorage.setItem(
            "loanPhone_" + returnedApplicantID,
            phone
        );
    }


    console.log(
        "PHONE SAVED:",
        phone
    );


    alert(
        data.message ||
        "Loan application submitted successfully!"
    );


    window.location.href =
        "my-applications.html";

    return;
}


        alert(
            data.message ||
            "Unable to submit loan application."
        );

    }

    catch (error) {

        console.error(
            "LOAN APPLICATION ERROR:",
            error
        );


        alert(
            "Unable to connect to the Bank Loan API."
        );
    }
}



// ==========================================
// GET INPUT VALUE
// ==========================================

function getInputValue(id) {

    const element =
        document.getElementById(id);


    if (!element) {
        return "";
    }


    return element.value.trim();
}


// ==========================================
// CHECK APPLICATION STATUS
// ==========================================

async function checkApplicationStatus() {

    const panElement =
        document.getElementById(
            "statusPan"
        );


    if (!panElement) {
        return;
    }


    const pan =
        panElement.value.trim();


    if (!pan) {

        alert(
            "Please enter your PAN number."
        );

        return;
    }


    try {

        const response =
            await fetch(
                `${API_BASE}/CheckApplicationStatus`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            panCard: pan
                        })
                }
            );


        const data =
            await response.json();


        console.log(
            "APPLICATION STATUS RESPONSE:",
            data
        );


        const resultElement =
            document.getElementById(
                "applicationStatusResult"
            );


        if (!resultElement) {
            return;
        }


        if (data.result) {

            resultElement.innerHTML = `

                <div class="alert alert-success">

                    <strong>
                        Application Status:
                    </strong>

                    ${escapeLoanHtml(
                        data.data?.applicationStatus ||
                        data.message ||
                        "Available"
                    )}

                </div>

            `;

        } else {

            resultElement.innerHTML = `

                <div class="alert alert-warning">

                    ${escapeLoanHtml(
                        data.message ||
                        "No active application found."
                    )}

                </div>

            `;
        }

    }

    catch (error) {

        console.error(
            "CHECK STATUS ERROR:",
            error
        );


        alert(
            "Unable to connect to the Bank Loan API."
        );
    }
}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeLoanHtml(value) {

    const div =
        document.createElement("div");


    div.textContent =
        value ?? "";


    return div.innerHTML;
}


// ==========================================
// INITIALIZE LOAN PAGE
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const loanAmount =
            document.getElementById(
                "loanAmount"
            );


        const interestRate =
            document.getElementById(
                "interestRate"
            );


        const loanTenure =
            document.getElementById(
                "loanTenure"
            );


        if (loanAmount) {

            loanAmount.addEventListener(
                "input",
                calculateEMI
            );
        }


        if (interestRate) {

            interestRate.addEventListener(
                "input",
                calculateEMI
            );
        }


        if (loanTenure) {

            loanTenure.addEventListener(
                "input",
                calculateEMI
            );

            loanTenure.addEventListener(
                "change",
                calculateEMI
            );
        }

       // ==========================================
// SET APPLICATION DATE
// ==========================================

const dateAppliedElement =
    document.getElementById("dateApplied");

if (dateAppliedElement) {

    const today =
        new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            today.getDate()
        ).padStart(2, "0");

    dateAppliedElement.value =
       `${year}-${month}-${day}`;
} 

        calculateEMI();

    }

);
