export function renderReport() {
    let report = `
    <section id="report-section" class="report-section">
               
     <div class="report_container">
                    <div class="report_header">
                        <h2>Get intouch</h2>
                        <p>Report a bug or suggest a feature</p>
                    </div>
                    <div class="report_form">
                        <form method="post" class="inner_report_form" id="report-form">
                            <input placeholder="Email" type="email" name="email" id="report_email">
                            <input placeholder="Make a title for your report" type="text" id="report_title">
                            <textarea placeholder="Describe your problem here..." name="report" id="report_body"></textarea>
                                <button id="report_btn">report</button>
                        </form>
                    </div>
    </div>
    </section>
    `

    const main = document.getElementById("main")
    if (main) {
      main.innerHTML = report
      attachFormListener()
    }else { 
        console.log("there is not login section");
    }
    // **** report section **** //
}

function attachFormListener() {
    const report_form = document.getElementById("report-form");
  
    if (report_form) {
        report_form.addEventListener("submit", handleReportSubmit);
    }
  }
  
function handleReportSubmit(event) {
    event.preventDefault(); // Prevent the default form submission
  
    // Collect form data
    const formData = {
      report_email: document.getElementById("report_email").value.trim(),
      report_title: document.getElementById("report_title").value.trim(),
      report_content: document.getElementById("report_body").value.trim()
    };
  
    console.log(JSON.stringify(formData))
  
    // Send form data via AJAX
    sendReportRequest(formData);
    // empty values:
         document.getElementById("report_email").value = ""
         document.getElementById("report_title").value = ""
         document.getElementById("report_body").value = ""

}
  
  function sendReportRequest(formData) {
    fetch("/api/report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
  
      .then((response) =>  {
        console.log(response)
        return response
    })
      .catch((error) => {
        console.error("Error:", error);
        alert("An error occurred. Please try again." , error);
      });
  }

