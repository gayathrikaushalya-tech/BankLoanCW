// ==========================================
// ADMIN.JS
// BANK LOAN SYSTEM
// ==========================================


// ==========================================
// CHECK ADMIN / BANK EMPLOYEE
// ==========================================

function checkAdminAccess() {

    const user = getUser();

    if (!user) {

        window.location.href = "index.html";

        return false;
    }

    const role =
        String(user.role || "")
            .toLowerCase()
            .trim();

    if (
        role !== "bankemployee" &&
        role !== "admin" &&
        role !== "bankuser"
    ) {

        alert(
            "Access denied. Bank Employee access required."
        );

        window.location.href =
            "customer-dashboard.html";

        return false;
    }

    return true;
}


// ==========================================
// GLOBAL STORAGE
// ==========================================

let allUsers = [];

let allApplications = [];


// ==========================================
// ==========================================
// ADMIN DASHBOARD
// ==========================================
// ==========================================


// ==========================================
// LOAD ADMIN DASHBOARD
// ==========================================

async function loadAdminDashboard() {

    console.log(
        "=========================================="
    );

    console.log(
        "LOADING ADMIN DASHBOARD..."
    );

    console.log(
        "=========================================="
    );


    const totalApplicationsElement =
        document.getElementById(
            "totalApplications"
        );

    const newApplicationsElement =
        document.getElementById(
            "newApplications"
        );

    const totalCustomersElement =
        document.getElementById(
            "totalCustomers"
        );

    const recentApplicationsElement =
        document.getElementById(
            "recentApplications"
        );


    if (
        !totalApplicationsElement &&
        !newApplicationsElement &&
        !totalCustomersElement &&
        !recentApplicationsElement
    ) {

        return;
    }


    // ======================================
    // INITIAL LOADING VALUES
    // ======================================

    if (totalApplicationsElement) {

        totalApplicationsElement.textContent =
            "...";
    }


    if (newApplicationsElement) {

        newApplicationsElement.textContent =
            "...";
    }


    if (totalCustomersElement) {

        totalCustomersElement.textContent =
            "...";
    }


    if (recentApplicationsElement) {

        recentApplicationsElement.innerHTML = `

            <tr>

                <td
                    colspan="4"
                    class="text-center">

                    Loading applications...

                </td>

            </tr>

        `;
    }


    try {

        // ==================================
        // LOAD USERS AND APPLICATIONS
        // AT THE SAME TIME
        // ==================================

        const [
            usersResponse,
            applicationsResponse
        ] = await Promise.all([

            fetch(
                `${API_BASE}/GetAllUsers`,
                {
                    method: "GET",

                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            ),

            fetch(
                `${API_BASE}/GetAllApplications`,
                {
                    method: "GET",

                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            )

        ]);


        // ==================================
        // USERS RESPONSE
        // ==================================

        const usersText =
            await usersResponse.text();


        let usersData;


        try {

            usersData =
                JSON.parse(usersText);

        } catch {

            usersData = {
                result: false,
                message: usersText
            };
        }


        console.log(
            "DASHBOARD USERS RESPONSE:",
            usersData
        );


        // ==================================
        // APPLICATIONS RESPONSE
        // ==================================

        const applicationsText =
            await applicationsResponse.text();


        let applicationsData;


        try {

            applicationsData =
                JSON.parse(
                    applicationsText
                );

        } catch {

            applicationsData = {
                result: false,
                message: applicationsText
            };
        }


        console.log(
            "DASHBOARD APPLICATIONS RESPONSE:",
            applicationsData
        );


        // ==================================
        // PREPARE USERS
        // ==================================

        const users =
            usersData.result &&
            Array.isArray(usersData.data)
                ? usersData.data
                : [];


        // ==================================
        // PREPARE APPLICATIONS
        // ==================================

        const applications =
            applicationsData.result &&
            Array.isArray(
                applicationsData.data
            )
                ? applicationsData.data
                : [];


        // ==================================
        // SAVE GLOBAL DATA
        // ==================================

        allUsers =
            users;

        allApplications =
            applications;


        console.log(
            "TOTAL USERS:",
            users.length
        );

        console.log(
            "TOTAL APPLICATIONS:",
            applications.length
        );


        // ==================================
        // TOTAL APPLICATIONS
        // ==================================

        if (totalApplicationsElement) {

            totalApplicationsElement.textContent =
                applications.length;
        }


        // ==================================
        // NEW APPLICATIONS
        // ==================================

        const newApplications =
            applications.filter(
                function (app) {

                    const status =
                        String(
                            app.applicationStatus ||
                            ""
                        )
                        .toLowerCase()
                        .trim();

                    return (
                        status === "new"
                    );
                }
            );


        if (newApplicationsElement) {

            newApplicationsElement.textContent =
                newApplications.length;
        }


        console.log(
            "NEW APPLICATIONS:",
            newApplications.length
        );


        // ==================================
        // TOTAL CUSTOMERS
        // ==================================

        const customers =
            users.filter(
                function (user) {

                    const role =
                        String(
                            user.role ||
                            ""
                        )
                        .toLowerCase()
                        .trim();

                    return (
                        role === "customer"
                    );
                }
            );


        if (totalCustomersElement) {

            totalCustomersElement.textContent =
                customers.length;
        }


        console.log(
            "TOTAL CUSTOMERS:",
            customers.length
        );


        // ==================================
        // RECENT APPLICATIONS
        // ==================================

        displayRecentApplications(
            applications
        );


    }

    catch (error) {

        console.error(
            "ADMIN DASHBOARD ERROR:",
            error
        );


        if (totalApplicationsElement) {

            totalApplicationsElement.textContent =
                "0";
        }


        if (newApplicationsElement) {

            newApplicationsElement.textContent =
                "0";
        }


        if (totalCustomersElement) {

            totalCustomersElement.textContent =
                "0";
        }


        if (recentApplicationsElement) {

            recentApplicationsElement.innerHTML = `

                <tr>

                    <td
                        colspan="4"
                        class="text-center text-danger">

                        Unable to load applications.

                    </td>

                </tr>

            `;
        }
    }
}


// ==========================================
// DISPLAY RECENT APPLICATIONS
// ==========================================

function displayRecentApplications(
    applications
) {

    const tbody =
        document.getElementById(
            "recentApplications"
        );


    if (!tbody) {

        return;
    }


    if (
        !applications ||
        applications.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="4"
                    class="text-center text-muted">

                    No applications found.

                </td>

            </tr>

        `;

        return;
    }


    // ======================================
    // COPY ARRAY
    // ======================================

    const sortedApplications =
        [...applications];


    // ======================================
    // SORT BY DATE - NEWEST FIRST
    // ======================================

    sortedApplications.sort(
        function (a, b) {

            const dateA =
                new Date(
                    a.dateApplied || 0
                ).getTime();


            const dateB =
                new Date(
                    b.dateApplied || 0
                ).getTime();


            return dateB - dateA;
        }
    );


    // ======================================
    // SHOW ONLY 5 RECENT APPLICATIONS
    // ======================================

    const recent =
        sortedApplications.slice(
            0,
            5
        );


    tbody.innerHTML = "";


    recent.forEach(
        function (app) {

            const row =
                document.createElement(
                    "tr"
                );


            const applicantID =
                app.applicantID ??
                app.applicantId ??
                app.id ??
                "-";


            const fullName =
                app.fullName ??
                app.customerName ??
                "-";


            const status =
                app.applicationStatus ??
                "Unknown";


            const date =
                app.dateApplied
                    ? formatAdminDate(
                        app.dateApplied
                    )
                    : "-";


            const statusClass =
                getAdminStatusClass(
                    status
                );


            row.innerHTML = `

                <td>
                    ${escapeAdminHTML(
                        applicantID
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        fullName
                    )}
                </td>

                <td>

                    <span
                        class="badge ${statusClass}">

                        ${escapeAdminHTML(
                            status
                        )}

                    </span>

                </td>

                <td>
                    ${escapeAdminHTML(
                        date
                    )}
                </td>

            `;


            tbody.appendChild(row);

        }
    );
}


// ==========================================
// USERS
// ==========================================


// ==========================================
// GET ALL USERS
// ==========================================

async function loadUsers() {

    const tbody =
        document.getElementById(
            "usersTableBody"
        );


    if (!tbody) {

        return;
    }


    tbody.innerHTML = `

        <tr>

            <td
                colspan="7"
                class="text-center">

                Loading users...

            </td>

        </tr>

    `;


    try {

        const response =
            await fetch(
                `${API_BASE}/GetAllUsers`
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
            "GET ALL USERS:",
            data
        );


        if (
            !response.ok ||
            data.result === false
        ) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="7"
                        class="text-center text-danger">

                        ${escapeAdminHTML(
                            data.message ||
                            "Unable to load users."
                        )}

                    </td>

                </tr>

            `;

            return;
        }


        allUsers =
            Array.isArray(data.data)
                ? data.data
                : [];


        displayUsers(
            allUsers
        );

    }

    catch (error) {

        console.error(
            "GET USERS ERROR:",
            error
        );


        tbody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="text-center text-danger">

                    Unable to connect to API.

                </td>

            </tr>

        `;
    }
}


// ==========================================
// DISPLAY USERS
// ==========================================

function displayUsers(users) {

    const tbody =
        document.getElementById(
            "usersTableBody"
        );


    const total =
        document.getElementById(
            "totalUsers"
        );


    if (!tbody) {

        return;
    }


    if (total) {

        total.textContent =
            users.length;
    }


    if (
        !users ||
        users.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    class="text-center text-muted">

                    No users found.

                </td>

            </tr>

        `;

        return;
    }


    tbody.innerHTML = "";


    users.forEach(
        function (user) {

            const row =
                document.createElement(
                    "tr"
                );


            const createdDate =
                user.createdDate
                    ? formatAdminDate(
                        user.createdDate
                    )
                    : "-";


            const role =
                user.role ||
                "Customer";


            const roleLower =
                String(
                    role
                ).toLowerCase();


            const badgeClass =
                roleLower === "bankemployee" ||
                roleLower === "admin" ||
                roleLower === "bankuser"
                    ? "bg-primary"
                    : "bg-success";


            row.innerHTML = `

                <td>
                    ${escapeAdminHTML(
                        user.userId ??
                        user.id ??
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        user.userName ||
                        user.username ||
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        user.fullName ||
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        user.emailId ||
                        user.email ||
                        "-"
                    )}
                </td>

                <td>

                    <span
                        class="badge ${badgeClass}">

                        ${escapeAdminHTML(
                            role
                        )}

                    </span>

                </td>

                <td>
                    ${createdDate}
                </td>

                <td>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        onclick="deleteUser(${Number(
                            user.userId ??
                            user.id ??
                            0
                        )})">

                        Delete

                    </button>

                </td>

            `;


            tbody.appendChild(row);

        }
    );
}


// ==========================================
// SEARCH USERS
// ==========================================

function filterUsers() {

    const search =
        (
            document.getElementById(
                "userSearch"
            )?.value || ""
        )
        .toLowerCase()
        .trim();


    const role =
        document.getElementById(
            "roleFilter"
        )?.value || "";


    const filtered =
        allUsers.filter(
            function (user) {

                const username =
                    String(
                        user.userName ||
                        user.username ||
                        ""
                    )
                    .toLowerCase();


                const fullName =
                    String(
                        user.fullName ||
                        ""
                    )
                    .toLowerCase();


                const email =
                    String(
                        user.emailId ||
                        user.email ||
                        ""
                    )
                    .toLowerCase();


                const matchesSearch =
                    !search ||
                    username.includes(search) ||
                    fullName.includes(search) ||
                    email.includes(search);


                const userRole =
                    String(
                        user.role ||
                        ""
                    )
                    .toLowerCase();


                const selectedRole =
                    String(
                        role ||
                        ""
                    )
                    .toLowerCase();


                const matchesRole =
                    !selectedRole ||
                    userRole === selectedRole;


                return (
                    matchesSearch &&
                    matchesRole
                );
            }
        );


    displayUsers(
        filtered
    );
}


// ==========================================
// DELETE USER
// ==========================================

async function deleteUser(userId) {

    if (!userId) {

        alert(
            "Invalid user ID."
        );

        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to delete this user?"
        );


    if (!confirmed) {

        return;
    }


    try {

        const response =
            await fetch(
                `${API_BASE}/DeleteUserByUserId`,
                {
                    method: "DELETE",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            userId:
                                Number(userId)
                        })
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
            "DELETE USER RESPONSE:",
            data
        );


        if (
            response.ok &&
            data.result
        ) {

            alert(
                data.message ||
                "User deleted successfully."
            );


            await loadUsers();

        } else {

            alert(
                data.message ||
                "Unable to delete user."
            );
        }

    }

    catch (error) {

        console.error(
            "DELETE USER ERROR:",
            error
        );


        alert(
            "Unable to connect to API."
        );
    }
}


// ==========================================
// APPLICATIONS
// ==========================================


// ==========================================
// GET ALL APPLICATIONS
// ==========================================

async function loadApplications() {

    const tbody =
        document.getElementById(
            "applicationsTableBody"
        );


    if (!tbody) {

        return;
    }


    tbody.innerHTML = `

        <tr>

            <td
                colspan="9"
                class="text-center">

                Loading applications...

            </td>

        </tr>

    `;


    try {

        const response =
            await fetch(
                `${API_BASE}/GetAllApplications`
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
            "GET ALL APPLICATIONS:",
            data
        );


        if (
            !response.ok ||
            data.result === false
        ) {

            tbody.innerHTML = `

                <tr>

                    <td
                        colspan="9"
                        class="text-center text-danger">

                        ${escapeAdminHTML(
                            data.message ||
                            "Unable to load applications."
                        )}

                    </td>

                </tr>

            `;

            return;
        }


        allApplications =
            Array.isArray(data.data)
                ? data.data
                : [];


        displayApplications(
            allApplications
        );

    }

    catch (error) {

        console.error(
            "GET APPLICATIONS ERROR:",
            error
        );


        tbody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    class="text-center text-danger">

                    Unable to connect to API.

                </td>

            </tr>

        `;
    }
}


// ==========================================
// DISPLAY APPLICATIONS
// ==========================================

function displayApplications(
    applications
) {

    const tbody =
        document.getElementById(
            "applicationsTableBody"
        );


    const total =
        document.getElementById(
            "totalApplications"
        );


    if (!tbody) {

        return;
    }


    if (total) {

        total.textContent =
            applications.length;
    }


    if (
        !applications ||
        applications.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    class="text-center text-muted">

                    No applications found.

                </td>

            </tr>

        `;

        return;
    }


    tbody.innerHTML = "";


    applications.forEach(
        function (app) {

            const row =
                document.createElement(
                    "tr"
                );


            const date =
                app.dateApplied
                    ? formatAdminDate(
                        app.dateApplied
                    )
                    : "-";


            const status =
                app.applicationStatus ||
                "Unknown";


            const statusClass =
                getAdminStatusClass(
                    status
                );


            const phone =
                app.customerPhone ??
                app.phone ??
                app.customerPhoneNumber ??
                app.phoneNumber ??
                app.mobileNumber ??
                app.mobile ??
                app.contactNumber ??
                app.contactNo ??
                app.mobileNo ??
                "-";


            row.innerHTML = `

                <td>
                    ${escapeAdminHTML(
                        app.applicantID ??
                        app.applicantId ??
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        app.fullName ??
                        app.customerName ??
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        app.email ??
                        app.emailId ??
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        phone
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        app.panCard ??
                        "-"
                    )}
                </td>

                <td>
                    ${escapeAdminHTML(
                        app.employmentStatus ??
                        "-"
                    )}
                </td>

                <td>

                    <span
                        class="badge ${statusClass}">

                        ${escapeAdminHTML(
                            status
                        )}

                    </span>

                </td>

                <td>
                    ${date}
                </td>

                <td>
                    ${escapeAdminHTML(
                        app.assignedToBankEmployee ||
                        app.assignedEmployee ||
                        "-"
                    )}
                </td>

            `;


            tbody.appendChild(row);

        }
    );
}


// ==========================================
// SEARCH APPLICATIONS
// ==========================================

function filterApplications() {

    const search =
        (
            document.getElementById(
                "applicationSearch"
            )?.value || ""
        )
        .toLowerCase()
        .trim();


    const status =
        document.getElementById(
            "applicationStatusFilter"
        )?.value || "";


    const filtered =
        allApplications.filter(
            function (app) {

                const matchesSearch =

                    !search ||

                    String(
                        app.fullName ||
                        app.customerName ||
                        ""
                    )
                    .toLowerCase()
                    .includes(search)

                    ||

                    String(
                        app.email ||
                        app.emailId ||
                        ""
                    )
                    .toLowerCase()
                    .includes(search)

                    ||

                    String(
                        app.panCard ||
                        ""
                    )
                    .toLowerCase()
                    .includes(search);


                const matchesStatus =

                    !status ||

                    String(
                        app.applicationStatus ||
                        ""
                    )
                    .toLowerCase() ===
                    String(
                        status
                    )
                    .toLowerCase();


                return (
                    matchesSearch &&
                    matchesStatus
                );

            }
        );


    displayApplications(
        filtered
    );
}


// ==========================================
// STATUS CLASS
// ==========================================

function getAdminStatusClass(status) {

    const value =
        String(
            status || ""
        )
        .toLowerCase()
        .trim();


    if (
        value === "new" ||
        value === "pending"
    ) {

        return "bg-primary";
    }


    if (
        value === "approve" ||
        value === "approved"
    ) {

        return "bg-success";
    }


    if (
        value === "reject" ||
        value === "rejected"
    ) {

        return "bg-danger";
    }


    if (
        value === "closed"
    ) {

        return "bg-dark";
    }


    return "bg-secondary";
}


// ==========================================
// FORMAT DATE
// ==========================================

function formatAdminDate(dateValue) {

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

        return String(
            dateValue
        );
    }


    return date.toLocaleDateString(
        "en-GB"
    );
}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeAdminHTML(value) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;
}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {


        // ==================================
        // ADMIN DASHBOARD
        // ==================================

        if (
            document.getElementById(
                "recentApplications"
            )
        ) {

            if (
                checkAdminAccess()
            ) {

                loadAdminDashboard();
            }
        }


        // ==================================
        // USERS PAGE
        // ==================================

        if (
            document.getElementById(
                "usersTableBody"
            )
        ) {

            if (
                checkAdminAccess()
            ) {

                loadUsers();
            }


            document.getElementById(
                "userSearch"
            )?.addEventListener(
                "input",
                filterUsers
            );


            document.getElementById(
                "roleFilter"
            )?.addEventListener(
                "change",
                filterUsers
            );


            document.getElementById(
                "refreshUsers"
            )?.addEventListener(
                "click",
                loadUsers
            );


            document.getElementById(
                "clearUserFilter"
            )?.addEventListener(
                "click",
                function () {

                    const search =
                        document.getElementById(
                            "userSearch"
                        );


                    const role =
                        document.getElementById(
                            "roleFilter"
                        );


                    if (search) {

                        search.value =
                            "";
                    }


                    if (role) {

                        role.value =
                            "";
                    }


                    displayUsers(
                        allUsers
                    );
                }
            );
        }


        // ==================================
        // APPLICATIONS PAGE
        // ==================================

        if (
            document.getElementById(
                "applicationsTableBody"
            )
        ) {

            if (
                checkAdminAccess()
            ) {

                loadApplications();
            }


            document.getElementById(
                "applicationSearch"
            )?.addEventListener(
                "input",
                filterApplications
            );


            document.getElementById(
                "applicationStatusFilter"
            )?.addEventListener(
                "change",
                filterApplications
            );


            document.getElementById(
                "refreshApplications"
            )?.addEventListener(
                "click",
                loadApplications
            );


            document.getElementById(
                "clearApplicationFilter"
            )?.addEventListener(
                "click",
                function () {

                    const search =
                        document.getElementById(
                            "applicationSearch"
                        );


                    const status =
                        document.getElementById(
                            "applicationStatusFilter"
                        );


                    if (search) {

                        search.value =
                            "";
                    }


                    if (status) {

                        status.value =
                            "";
                    }


                    displayApplications(
                        allApplications
                    );
                }
            );
        }

    }
);