// ========================================
// 📅 일일 캘린더 → Slack 알림 스크립트
// 채널: #일정알림 (C0B0UGCJQ9E)
// 실행 시간: 매일 오전 7시
// ========================================

var SLACK_CHANNEL_ID = "C0B0UGCJQ9E"; // #일정알림
var SLACK_BOT_TOKEN = "여기에_Slack_Bot_Token_입력"; // 아래 설명 참고

function sendDailyCalendarToSlack() {
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  // 모든 캘린더에서 오늘 일정 수집
  var calendars = CalendarApp.getAllCalendars();
  var allEvents = [];

  calendars.forEach(function(cal) {
    var events = cal.getEvents(today, tomorrow);
    events.forEach(function(event) {
      allEvents.push({
        title: event.getTitle(),
        start: event.getStartTime(),
        end: event.getEndTime(),
        isAllDay: event.isAllDayEvent(),
        calendarName: cal.getName(),
        location: event.getLocation() || "",
        description: event.getDescription() || ""
      });
    });
  });

  // 시작 시간 순으로 정렬
  allEvents.sort(function(a, b) {
    return a.start - b.start;
  });

  // 날짜 포맷
  var dateStr = Utilities.formatDate(today, "Asia/Seoul", "M월 d일 (E)");
  var weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  var dayOfWeek = weekdays[today.getDay()];
  dateStr = Utilities.formatDate(today, "Asia/Seoul", "M월 d일") + " (" + dayOfWeek + ")";

  // 메시지 구성
  var message = "";

  if (allEvents.length === 0) {
    message = "📅 *" + dateStr + " 일정*\n\n오늘은 등록된 일정이 없습니다. 😊";
  } else {
    message = "📅 *" + dateStr + " 일정* (" + allEvents.length + "건)\n\n";
    
    allEvents.forEach(function(event) {
      var timeStr = "";
      if (event.isAllDay) {
        timeStr = "종일";
      } else {
        var startStr = Utilities.formatDate(event.start, "Asia/Seoul", "HH:mm");
        var endStr = Utilities.formatDate(event.end, "Asia/Seoul", "HH:mm");
        timeStr = startStr + " ~ " + endStr;
      }
      
      message += "• *" + event.title + "*";
      message += "  `" + timeStr + "`";
      if (event.location) {
        message += "  📍 " + event.location;
      }
      message += "\n";
    });
  }

  // Slack으로 전송
  var payload = {
    channel: SLACK_CHANNEL_ID,
    text: message,
    mrkdwn: true
  };

  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      Authorization: "Bearer " + SLACK_BOT_TOKEN
    },
    payload: JSON.stringify(payload)
  };

  var response = UrlFetchApp.fetch("https://slack.com/api/chat.postMessage", options);
  var result = JSON.parse(response.getContentText());

  if (!result.ok) {
    Logger.log("Slack 전송 실패: " + result.error);
  } else {
    Logger.log("전송 성공! " + allEvents.length + "건");
  }
}
