const workflowUrl = 'https://api.github.com/repos/bernarduswillson/bernarduswillson/actions/workflows/main.yml/dispatches';

function runAnimation() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) {
    throw new Error('Set GITHUB_TOKEN in Project Settings → Script Properties.');
  }

  const response = UrlFetchApp.fetch(workflowUrl, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2026-03-10',
    },
    payload: JSON.stringify({ ref: 'main' }),
    followRedirects: false,
    muteHttpExceptions: true,
  });
  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error('GitHub workflow dispatch failed (HTTP ' + status + '): ' + response.getContentText());
  }
}

function installMidnightTrigger() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const installed = ScriptApp.getProjectTriggers().some(trigger =>
      trigger.getHandlerFunction() === 'runAnimation' &&
      trigger.getEventType() === ScriptApp.EventType.CLOCK
    );
    if (!installed) {
      ScriptApp.newTrigger('runAnimation').timeBased()
        .atHour(0).nearMinute(0).everyDays(1).inTimezone('Asia/Jakarta').create();
    }
  } finally {
    lock.releaseLock();
  }
}
