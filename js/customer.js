// ==========================================
// CUSTOMER.JS
// BANK LOAN SYSTEM
// ==========================================


// ==========================================
// GLOBAL APPLICATION STORAGE
// ==========================================

let myApplications = [];


// ==========================================
// GET CURRENT USER
// ==========================================

function getCurrentCustomer() {

    return getUser();

}


// ==========================================
// LOAD CUSTOMER DASHBOARD
// ==========================================

function loadCustomerDashboard() {

    const user = getUser();

    if (!user) {
        return;
    }

    const nameElement =
        document.getElementById("customerName");

    if (nameElement) {

        nameElement.textContent =
            user.fullName ||
            user.userName ||
            "Customer";
    }
}


// ==========================================
// LOAD CUSTOMER INFORMATION
// ==========================================

function loadCustomerInformation() {

    const user = getUser();

    if (!user) {
        return;
    }

    const nameElement =
        document.getElementById("customerName");

    const usernameElement =
        document.getElementById("customerUsername");

    const emailElement =
        document.getElementById("customerEmail");

    if (nameElement) {

        nameElement.textContent =
            user.fullName || "-";
    }

    if (usernameElement) {

        usernameElement.textContent =
            user.userName || "-";
    }

    if (emailElement) {

        emailElement.textContent =
            user.emailId || "-";
    }
}


// ==========================================
// GET MY APPLICATIONS
// ==========================================

async function loadMyApplications() {

    const table =
        document.getElementById(
            "myApplicationsTable"
        );

    if (!table) {
        return;
    }

    const user = getUser();

    if (!user) {

        window.location.href =
            "index.html";

        return;
    }

    const customerId =
        Number(
            user.userId ||
            user.customerId ||
            0
        );

    if (!customerId) {

        table.innerHTML = `
            <tr>
                <td colspan="9"
                    class="text-center text-danger py-5">

                    Customer ID could not be found.

                </td>
            </tr>
        `;

        console.error(
            "CUSTOMER ID NOT FOUND:",
            user
        );

        return;
    }

    table.innerHTML = `
        <tr>
            <td colspan="9"
                class="text-center py-5">

                <div class="spinner-border text-primary"></div>

                <div class="mt-2">
                    Loading applications...
                </div>

            </td>
        </tr>
    `;

    try {

        const url =
            `${API_BASE}/GetMyApplications?customerId=${customerId}`;

        console.log(
            "GET MY APPLICATIONS URL:",
            url
        );

        const response =
            await fetch(
                url,
                {
                    method: "GET",
                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );

        const data =
            await response.json();

        console.log(
            "MY APPLICATIONS RESPONSE:",
            data
        );

        // IMPORTANT
        console.log(
            "FIRST APPLICATION OBJECT:",
            data.data?.[0]
        );

        if (
            !response.ok ||
            !data.result
        ) {

            table.innerHTML = `
                <tr>
                    <td colspan="9"
                        class="text-center text-danger py-5">

                        ${
                            escapeCustomerHtml(
                                data.message ||
                                "Unable to load applications."
                            )
                        }

                    </td>
                </tr>
            `;

            return;
        }

        if (
            !Array.isArray(data.data) ||
            data.data.length === 0
        ) {

            myApplications = [];

            table.innerHTML = `
                <tr>
                    <td colspan="9"
                        class="text-center py-5 text-muted">

                        <div class="fs-1">📄</div>

                        <h5>No Applications Found</h5>

                        <p>
                            You haven't submitted
                            any loan applications yet.
                        </p>

                        <a
                            href="apply-loan.html"
                            class="btn btn-primary">

                            Apply for a Loan

                        </a>

                    </td>
                </tr>
            `;

            return;
        }

        // ======================================
        // SAVE APPLICATIONS GLOBALLY
        // ======================================

        myApplications =
            data.data;

        console.log(
            "MY APPLICATIONS SAVED:",
            myApplications
        );

        renderMyApplications(
            myApplications
        );

    }

    catch (error) {

        console.error(
            "GET MY APPLICATIONS ERROR:",
            error
        );

        table.innerHTML = `
            <tr>
                <td colspan="9"
                    class="text-center text-danger py-5">

                    <h5>
                        Unable to load applications
                    </h5>

                    <p>
                        Please check your API connection
                        and try again.
                    </p>

                    <button
                        type="button"
                        class="btn btn-outline-primary"
                        onclick="loadMyApplications()">

                        Try Again

                    </button>

                </td>
            </tr>
        `;
    }
}


// ==========================================
// GET PHONE NUMBER
// ==========================================

function getApplicationPhone(app) {

    const user = getUser();

    // ======================================
    // FIRST: CHECK API APPLICATION
    // ======================================

    const apiPhone =
        app.phone ||
        app.customerPhone ||
        app.customerPhoneNumber ||
        app.phoneNumber ||
        app.mobileNumber ||
        app.mobile ||
        app.contactNumber ||
        app.contactNo ||
        app.mobileNo;

    if (
        apiPhone &&
        String(apiPhone).trim() !== ""
    ) {

        return String(apiPhone).trim();
    }


    // ======================================
    // SECOND: CHECK LOGGED-IN USER
    // ======================================

    const userPhone =
        user?.phone ||
        user?.customerPhone ||
        user?.customerPhoneNumber ||
        user?.phoneNumber ||
        user?.mobileNumber ||
        user?.mobile ||
        user?.contactNumber ||
        user?.contactNo ||
        user?.mobileNo;

    if (
        userPhone &&
        String(userPhone).trim() !== ""
    ) {

        return String(userPhone).trim();
    }


    // ======================================
    // THIRD: CHECK SAVED APPLICATION PHONE
    // ======================================

    const applicantID =
        app.applicantID;

    if (applicantID) {

        const savedPhone =
            localStorage.getItem(
                "loanPhone_" + applicantID
            );

        if (
            savedPhone &&
            savedPhone.trim() !== ""
        ) {

            return savedPhone.trim();
        }
    }


    // ======================================
    // FOURTH: CHECK CUSTOMER PHONE
    // ======================================

    const customerId =
        app.customerId ||
        app.customerID ||
        user?.userId;

    if (customerId) {

        const customerPhone =
            localStorage.getItem(
                "customerPhone_" + customerId
            );

        if (
            customerPhone &&
            customerPhone.trim() !== ""
        ) {

            return customerPhone.trim();
        }
    }


    return "-";
}


// ==========================================
// RENDER APPLICATIONS
// ==========================================

function renderMyApplications(
    applications
) {

    const table =
        document.getElementById(
            "myApplicationsTable"
        );

    if (!table) {
        return;
    }

    table.innerHTML = "";

    const user = getUser();

    console.log(
        "CURRENT LOGGED IN USER:",
        user
    );


    applications.forEach(
        function (app) {

            const row =
                document.createElement("tr");


            // ==================================
            // CUSTOMER ID
            // ==================================

            const customerId =
                app.customerId ??
                app.customerID ??
                user?.userId ??
                "-";


            // ==================================
            // FULL NAME
            // ==================================

            const fullName =
                app.fullName ??
                app.customerName ??
                user?.fullName ??
                "-";


            // ==================================
            // EMAIL
            // ==================================

            const email =
                app.email ??
                app.emailId ??
                app.customerEmail ??
                user?.emailId ??
                "-";


            // ==================================
            // PHONE
            // ==================================

            const phone =
                getApplicationPhone(app);


            // ==================================
            // PAN
            // ==================================

            const pan =
                app.panCard ??
                "-";


            // ==================================
            // EMPLOYMENT
            // ==================================

            const employment =
                app.employmentStatus ??
                "-";


            // ==================================
            // STATUS
            // ==================================

            const status =
                app.applicationStatus ??
                "Unknown";


            const statusClass =
                getStatusClass(status);


            // ==================================
            // DATE
            // ==================================

            const date =
                formatDate(
                    app.dateApplied
                );


            // ==================================
            // TABLE ROW
            // ==================================

            row.innerHTML = `

                <td>
                    ${escapeCustomerHtml(
                        customerId
                    )}
                </td>

                <td>
                    ${escapeCustomerHtml(
                        fullName
                    )}
                </td>

                <td>
                    ${escapeCustomerHtml(
                        email
                    )}
                </td>

                <td>
                    ${escapeCustomerHtml(
                        phone
                    )}
                </td>

                <td>
                    ${escapeCustomerHtml(
                        pan
                    )}
                </td>

                <td>
                    ${escapeCustomerHtml(
                        employment
                    )}
                </td>

                <td>

                    <span
                        class="status-badge ${statusClass}">

                        ${escapeCustomerHtml(
                            status
                        )}

                    </span>

                </td>

                <td>
                    ${date}
                </td>

                <td>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-primary"
                        onclick="viewMyApplication(${Number(
                            app.applicantID
                        )})">

                        View

                    </button>

                </td>

            `;

            table.appendChild(row);

        }
    );
}


// ==========================================
// VIEW ONE APPLICATION
// ==========================================

function viewMyApplication(applicantID) {

    console.log(
        "VIEW APPLICATION ID:",
        applicantID
    );

    console.log(
        "AVAILABLE APPLICATIONS:",
        myApplications
    );


    // ======================================
    // FIND APPLICATION
    // ======================================

    const application =
        myApplications.find(
            function (app) {

                return Number(
                    app.applicantID
                ) === Number(
                    applicantID
                );

            }
        );


    if (!application) {

        alert(
            "Application details could not be found."
        );

        console.error(
            "APPLICATION NOT FOUND:",
            applicantID,
            myApplications
        );

        return;
    }


    console.log(
        "SELECTED APPLICATION:",
        application
    );


    // ======================================
    // SHOW DETAILS
    // ======================================

    showApplicationDetails(
        application
    );
}


// ==========================================
// SHOW APPLICATION DETAILS
// ==========================================

function showApplicationDetails(app) {

    const user =
        getUser();


    console.log(
        "APPLICATION DETAILS:",
        app
    );

    console.log(
        "USER DETAILS:",
        user
    );


    // ======================================
    // APPLICATION ID
    // ======================================

    setElementText(
        "detailApplicantID",
        app.applicantID ?? "-"
    );


    // ======================================
    // FULL NAME
    // ======================================

    setElementText(
        "detailFullName",

        app.fullName ??
        app.customerName ??
        user?.fullName ??
        "-"
    );


    // ======================================
    // EMAIL
    // ======================================

    setElementText(
        "detailEmail",

        app.email ??
        app.emailId ??
        app.customerEmail ??
        user?.emailId ??
        "-"
    );


    // ======================================
    // PHONE
    // ======================================

    const phone =
        getApplicationPhone(app);


    setElementText(
        "detailPhone",
        phone
    );


    // ======================================
    // PAN
    // ======================================

    setElementText(
        "detailPan",
        app.panCard ?? "-"
    );


    // ======================================
    // EMPLOYMENT
    // ======================================

    setElementText(
        "detailEmployment",
        app.employmentStatus ?? "-"
    );


    // ======================================
    // STATUS
    // ======================================

    setElementText(
        "detailStatus",

        app.applicationStatus ??
        "Unknown"
    );


    // ======================================
    // ASSIGNED EMPLOYEE
    // ======================================

    setElementText(
        "detailEmployee",

        app.assignedToBankEmployee ??
        app.assignedEmployee ??
        "-"
    );


    // ======================================
    // DATE
    // ======================================

    setElementText(
        "detailDate",

        formatDate(
            app.dateApplied
        )
    );


    // ======================================
    // OPEN MODAL
    // ======================================

    const modalElement =
        document.getElementById(
            "myApplicationModal"
        );


    if (!modalElement) {

        console.error(
            "Modal #myApplicationModal not found."
        );

        return;
    }


    if (
        typeof bootstrap === "undefined"
    ) {

        alert(
            "Bootstrap JavaScript is not loaded."
        );

        return;
    }


    const modal =
        bootstrap.Modal.getOrCreateInstance(
            modalElement
        );


    modal.show();
}


// ==========================================
// STATUS CLASS
// ==========================================

function getStatusClass(status) {

    const value =
        String(status || "")
            .toLowerCase()
            .trim();


    if (
        value === "approve" ||
        value === "approved"
    ) {

        return "status-approved";
    }


    if (
        value === "reject" ||
        value === "rejected"
    ) {

        return "status-rejected";
    }


    if (
        value === "closed"
    ) {

        return "status-closed";
    }


    if (
        value === "new" ||
        value === "pending"
    ) {

        return "status-new";
    }


    return "status-other";
}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "-";
    }


    const date =
        new Date(dateValue);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return String(dateValue);
    }


    return date.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}


// ==========================================
// SET ELEMENT TEXT
// ==========================================

function setElementText(
    elementId,
    value
) {

    const element =
        document.getElementById(
            elementId
        );


    if (element) {

        element.textContent =
            value ?? "-";
    }
}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeCustomerHtml(value) {

    const div =
        document.createElement("div");


    div.textContent =
        value ?? "-";


    return div.innerHTML;
}


// ==========================================
// INITIALIZE CUSTOMER
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const user =
            getUser();


        if (!user) {
            return;
        }


        // ==================================
        // CUSTOMER DASHBOARD
        // ==================================

        if (
            document.getElementById(
                "customerName"
            ) &&
            !document.getElementById(
                "myApplicationsTable"
            )
        ) {

            loadCustomerDashboard();
        }


        // ==================================
        // MY APPLICATIONS
        // ==================================

        if (
            document.getElementById(
                "myApplicationsTable"
            )
        ) {

            loadCustomerInformation();

            loadMyApplications();
        }

    }
);