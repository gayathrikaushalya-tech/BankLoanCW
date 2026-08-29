// ==========================================
// AUTH.JS
// BANK LOAN SYSTEM
// ==========================================


// ==========================================
// GET CURRENT USER
// ==========================================

function getUser() {

    const user =
        localStorage.getItem("bankLoanUser");

    if (!user) {
        return null;
    }

    try {

        return JSON.parse(user);

    } catch (error) {

        console.error(
            "Invalid stored user:",
            error
        );

        localStorage.removeItem("bankLoanUser");

        return null;
    }
}


// ==========================================
// SAVE USER
// ==========================================

function saveUser(user) {

    localStorage.setItem(
        "bankLoanUser",
        JSON.stringify(user)
    );
}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem("bankLoanUser");

    localStorage.removeItem("bankLoanMode");

    sessionStorage.removeItem("viewMode");

    window.location.href = "index.html";
}


// ==========================================
// LOGIN
// ==========================================

async function loginUser(event) {

    if (event) {
        event.preventDefault();
    }

    const usernameElement =
        document.getElementById("username");

    const passwordElement =
        document.getElementById("password");

    if (!usernameElement || !passwordElement) {
        console.error("Login fields not found.");
        return;
    }

    const username =
        usernameElement.value.trim();

    const password =
        passwordElement.value;

    if (!username || !password) {

        alert("Please enter username and password.");
        return;
    }

    const loginData = {
        userName: username,
        password: password
    };

    console.log("LOGIN REQUEST:", loginData);

    try {

        const response = await fetch(
            `${API_BASE}/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify(loginData)
            }
        );

        console.log(
            "LOGIN STATUS:",
            response.status
        );

        const text =
            await response.text();

        console.log(
            "LOGIN RAW RESPONSE:",
            text
        );

        let data;

        try {
            data = JSON.parse(text);
        } catch {
            data = {
                message: text
            };
        }

        console.log(
            "LOGIN DATA:",
            data
        );


        // =====================================
        // CHECK LOGIN RESULT
        // =====================================

        if (!response.ok) {

            alert(
                data.message ||
                "Login failed."
            );

            return;
        }


        if (
            data.result === false
        ) {

            alert(
                data.message ||
                "Incorrect username or password."
            );

            return;
        }


        // =====================================
        // GET USER
        // =====================================

        let user =
            data.data ||
            data.user;


        // =====================================
        // IF LOGIN DOES NOT RETURN USER
        // GET USERS
        // =====================================

        if (!user) {

            console.log(
                "Login successful but user data not returned. Getting users..."
            );

            const usersResponse =
                await fetch(
                    `${API_BASE}/GetAllUsers`
                );

            const usersText =
                await usersResponse.text();

            console.log(
                "GET USERS RESPONSE:",
                usersText
            );

            let usersData;

            try {
                usersData =
                    JSON.parse(usersText);
            } catch {
                usersData = {};
            }

            if (
                usersData.result &&
                Array.isArray(usersData.data)
            ) {

                user =
                    usersData.data.find(
                        u =>
                            String(
                                u.userName || ""
                            ).toLowerCase() ===
                            username.toLowerCase()
                    );
            }
        }


        // =====================================
        // USER NOT FOUND
        // =====================================

        if (!user) {

            alert(
                "Login successful, but user information could not be retrieved."
            );

            console.error(
                "USER DATA NOT FOUND:",
                data
            );

            return;
        }


        // =====================================
        // NORMALIZE USER
        // =====================================

      const normalizedUser = {

    userId:
        user.userId ??
        user.id ??
        0,

    userName:
        user.userName ??
        user.username ??
        username,

    fullName:
        user.fullName ??
        "",

    emailId:
        user.emailId ??
        user.email ??
        "",

    phone:
        user.phone ??
        user.customerPhone ??
        user.customerPhoneNumber ??
        user.phoneNumber ??
        user.mobileNumber ??
        user.mobile ??
        user.contactNumber ??
        user.contactNo ??
        user.mobileNo ??
        "",

    customerPhone:
        user.customerPhone ??
        user.phone ??
        user.phoneNumber ??
        "",

    role:
        user.role ??
        "Customer",

    projectName:
        user.projectName ??
        "BankLoan"
};


        console.log(
            "LOGGED IN USER:",
            normalizedUser
        );


        // =====================================
        // SAVE USER
        // =====================================

        saveUser(
            normalizedUser
        );


        // =====================================
        // REDIRECT BASED ON ROLE
        // =====================================

        if (
            String(
                normalizedUser.role
            ).toLowerCase() ===
            "bankemployee"
        ) {

            localStorage.setItem(
                "bankLoanMode",
                "admin"
            );

            window.location.href =
                "admin-dashboard.html";

        } else {

            localStorage.setItem(
                "bankLoanMode",
                "customer"
            );

            window.location.href =
                "customer-dashboard.html";
        }

    }

    catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );

        alert(
            "Login error: " +
            error.message
        );
    }
}

// ==========================================
// CUSTOMER REGISTRATION
// ==========================================

async function registerCustomer() {

    const fullNameElement =
        document.getElementById("fullName");

    const usernameElement =
        document.getElementById("username");

    const emailElement =
        document.getElementById("email");

    const passwordElement =
        document.getElementById("password");


    if (
        !fullNameElement ||
        !usernameElement ||
        !emailElement ||
        !passwordElement
    ) {

        alert("Registration fields not found.");
        return;
    }


    const fullName =
        fullNameElement.value.trim();

    const userName =
        usernameElement.value.trim();

    const emailId =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    // =====================================
    // VALIDATION
    // =====================================

    if (
        !fullName ||
        !userName ||
        !emailId ||
        !password
    ) {

        alert(
            "Please fill all registration fields."
        );

        return;
    }


    if (password.length < 6) {

        alert(
            "Password must be at least 6 characters."
        );

        return;
    }


    // =====================================
    // REQUEST BODY
    // =====================================

    const registerData = {

        userId: 0,

        userName: userName,

        password: password,

        fullName: fullName,

        emailId: emailId,

        role: "Customer",

        projectName: "BankLoan"

    };


    console.log(
        "REGISTER REQUEST:",
        registerData
    );


    try {

        const response =
            await fetch(

                `${API_BASE}/RegisterCustomer`,

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Accept":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            registerData
                        )

                }

            );


        console.log(
            "REGISTER STATUS:",
            response.status
        );


        const text =
            await response.text();


        console.log(
            "REGISTER RAW RESPONSE:",
            text
        );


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
            "REGISTER RESPONSE:",
            data
        );


        // =====================================
        // SUCCESS
        // =====================================

        if (
            response.ok &&
            data.result
        ) {

            alert(
                data.message ||
                "Customer registered successfully!"
            );


            window.location.href =
                "index.html";


            return;
        }


        // =====================================
        // ERROR
        // =====================================

        alert(
            data.message ||
            "Unable to register customer."
        );

    }

    catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        alert(
            "Registration error: " +
            error.message
        );

    }
}

// ==========================================
// REQUIRE LOGIN
// ==========================================

function requireLogin() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return false;
    }


    return true;
}


// ==========================================
// REQUIRE BANK EMPLOYEE
// ==========================================

function requireBankEmployee() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return false;
    }


    const role =
        String(
            user.role || ""
        ).toLowerCase();


    if (
        role !== "bankemployee" &&
        role !== "admin" &&
        role !== "bankuser"
    ) {

        alert(
            "Access denied. Bank Employee access is required."
        );

        window.location.href =
            "customer-dashboard.html";

        return false;
    }


    return true;
}


// ==========================================
// REQUIRE CUSTOMER
// ==========================================

function requireCustomer() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return false;
    }


    const role =
        String(
            user.role || ""
        ).toLowerCase();


    if (
        role === "bankemployee" ||
        role === "admin" ||
        role === "bankuser"
    ) {

        window.location.href =
            "admin-dashboard.html";

        return false;
    }


    return true;
}


// ==========================================
// INITIALIZE AUTH
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const loginForm =
            document.getElementById("loginForm");


        if (loginForm) {

            loginForm.addEventListener(
                "submit",
                loginUser
            );
        }


        const logoutButtons =
            document.querySelectorAll(
                ".logout-btn"
            );


        logoutButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    logout
                );

            }
        );

    }
);