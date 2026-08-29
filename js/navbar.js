// ==========================================
// NAVBAR
// BANK LOAN SYSTEM
// ==========================================


// ==========================================
// CREATE NAVBAR
// ==========================================

function createNavbar() {

    const navbarContainer =
        document.getElementById("navbar");


    if (!navbarContainer) {
        return;
    }


    const user =
        getUser();


    if (!user) {
        return;
    }


    const role =
        String(
            user.role || "Customer"
        ).toLowerCase();


    const isAdmin =
        role === "admin" ||
        role === "bankemployee" ||
        role === "bankuser";


    const dashboardPage =
        isAdmin
            ? "admin-dashboard.html"
            : "customer-dashboard.html";


    navbarContainer.innerHTML = `

        <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">

            <div class="container-fluid">

                <a
                    class="navbar-brand fw-bold"
                    href="${dashboardPage}">

                    🏦 Bank Loan System

                </a>


                <button
                    class="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNavbar"
                    aria-controls="mainNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation">

                    <span class="navbar-toggler-icon"></span>

                </button>


                <div
                    class="collapse navbar-collapse"
                    id="mainNavbar">


                    <!-- LEFT MENU -->

                    <ul
                        class="navbar-nav me-auto mb-2 mb-lg-0">


                        ${
                            isAdmin

                            ?

                            `

                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="admin-dashboard.html">

                                    Dashboard

                                </a>

                            </li>


                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="manage-applications.html">

                                    Applications

                                </a>

                            </li>


                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="manage-users.html">

                                    Users

                                </a>

                            </li>

                            `

                            :

                            `

                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="customer-dashboard.html">

                                    Dashboard

                                </a>

                            </li>


                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="apply-loan.html">

                                    Apply Loan

                                </a>

                            </li>


                            <li class="nav-item">

                                <a
                                    class="nav-link"
                                    href="my-applications.html">

                                    My Applications

                                </a>

                            </li>

                            `
                        }

                    </ul>


                    <!-- RIGHT SIDE -->

                    <div
                        class="d-flex
                               align-items-center
                               gap-2
                               flex-wrap">


                        ${
                            isAdmin

                            ?

                            `

                            <button
                                type="button"
                                class="btn btn-light btn-sm"
                                onclick="switchToCustomerMode()">

                                👤 Customer Mode

                            </button>

                            `

                            :

                            `

                            <button
                                type="button"
                                class="btn btn-light btn-sm"
                                onclick="switchToAdminMode()">

                                🛡️ Admin Mode

                            </button>

                            `
                        }


                        <span class="text-white">

                            👤

                            ${escapeHtml(
                                user.fullName ||
                                user.userName ||
                                "User"
                            )}

                        </span>


                        <button
                            type="button"
                            class="btn btn-danger btn-sm"
                            onclick="logout()">

                            Logout

                        </button>

                    </div>

                </div>

            </div>

        </nav>

    `;
}


// ==========================================
// SWITCH TO CUSTOMER MODE
// ==========================================

function switchToCustomerMode() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return;
    }


    sessionStorage.setItem(
        "viewMode",
        "customer"
    );


    window.location.href =
        "customer-dashboard.html";
}


// ==========================================
// SWITCH TO ADMIN MODE
// ==========================================

function switchToAdminMode() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return;
    }


    const role =
        String(
            user.role || ""
        ).toLowerCase();


    if (
        role !== "admin" &&
        role !== "bankemployee" &&
        role !== "bankuser"
    ) {

        alert(
            "You do not have permission to access Admin Mode."
        );

        return;
    }


    sessionStorage.setItem(
        "viewMode",
        "admin"
    );


    window.location.href =
        "admin-dashboard.html";
}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHtml(value) {

    const div =
        document.createElement("div");


    div.textContent =
        value ?? "";


    return div.innerHTML;
}


// ==========================================
// HIGHLIGHT CURRENT PAGE
// ==========================================

function highlightCurrentPage() {

    const currentPage =
        window.location.pathname
            .split("/")
            .pop();


    const links =
        document.querySelectorAll(
            "#mainNavbar .nav-link"
        );


    links.forEach(
        function (link) {

            const linkPage =
                link.getAttribute("href");


            if (
                linkPage === currentPage
            ) {

                link.classList.add("active");

            }

        }
    );
}


// ==========================================
// PAGE ACCESS CONTROL
// ==========================================

function protectPage() {

    const user =
        getUser();


    if (!user) {

        window.location.href =
            "index.html";

        return;
    }


    const currentPage =
        window.location.pathname
            .split("/")
            .pop();


    const adminPages = [

        "admin-dashboard.html",

        "manage-applications.html",

        "manage-users.html"

    ];


    const customerPages = [

        "customer-dashboard.html",

        "apply-loan.html",

        "my-applications.html"

    ];


    const role =
        String(
            user.role || "Customer"
        ).toLowerCase();


    const isAdmin =
        role === "admin" ||
        role === "bankemployee" ||
        role === "bankuser";


    // ======================================
    // CUSTOMER ACCESSING ADMIN PAGE
    // ======================================

    if (
        adminPages.includes(currentPage) &&
        !isAdmin
    ) {

        alert(
            "Access denied. Bank Employee permission required."
        );


        window.location.href =
            "customer-dashboard.html";

        return;
    }


    // ======================================
    // ADMIN ACCESSING CUSTOMER PAGE
    // ======================================

    if (
        customerPages.includes(currentPage) &&
        isAdmin
    ) {

        // Admins are allowed to use Customer Mode.
        return;
    }
}


// ==========================================
// INITIALIZE NAVBAR
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const user =
            getUser();


        if (!user) {
            return;
        }


        protectPage();

        createNavbar();

        highlightCurrentPage();

    }
);