// Install manually in the club account only after approval. No automatic trigger.
function deliverChapterCertificates() {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("DELIVERY_URL");
  const secret = props.getProperty("DELIVERY_WORKER_SECRET");
  if (props.getProperty("ENABLE_DELIVERY") !== "true" || !secret || !/^https:\/\/[^/]+\/api\/delivery$/.test(url)) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  function post(body) {
    return UrlFetchApp.fetch(url, { method:"post", contentType:"application/json", followRedirects:false,
      headers:{Authorization:"Bearer "+secret}, payload:JSON.stringify(body), muteHttpExceptions:true });
  }
  try {
    for (let i=0; i<5 && MailApp.getRemainingDailyQuota()>0; i++) {
      const response = post({action:"claim"});
      if (response.getResponseCode() !== 200) return;
      const work = JSON.parse(response.getContentText());
      let result = "review";
      try {
        MailApp.sendEmail({ to:work.recipient, subject:"Your AlgoZenith SRMCEM certificate",
          body:"Your certificate is attached. This private download link expires in seven days.\n"+work.link,
          attachments:[Utilities.newBlob(Utilities.base64Decode(work.pdf),"application/pdf","certificate.pdf")] });
        result = "sent";
      } finally {
        const receipt = post({job:work.job,lease:work.lease,result:result});
        if (receipt.getResponseCode() !== 204) throw new Error("Check delivery status before retrying");
      }
    }
  } finally { lock.releaseLock(); }
}
