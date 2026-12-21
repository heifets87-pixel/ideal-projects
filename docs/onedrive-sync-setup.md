# הפעלת סנכרון דרך OneDrive – מדריך הגדרה

הסנכרון שומר את כל נתוני האפליקציה בקובץ אחד ב-OneDrive שלך:
`OneDrive > Apps > IDEAL-Projects > ideal-data.json`,
ומסמכים מצורפים כקבצים רגילים בתיקייה `Apps/IDEAL-Projects/files`.
כל מכשיר שמחובר לאותו חשבון Microsoft רואה את אותם נתונים.

כדי שזה יעבוד צריך לעשות פעם אחת שלושה דברים:

1. לאחסן את האפליקציה בכתובת קבועה (https).
2. לרשום את האפליקציה ב-Microsoft Entra.
3. להזין את המזהים באפליקציה ולהתחבר בכל מכשיר.

---

## 1. כתובת קבועה לאפליקציה

Microsoft מחזירה את המשתמש אחרי ההתחברות רק לכתובת שנרשמה מראש, לכן האפליקציה צריכה לרוץ בכתובת https קבועה.

**אפשרות מומלצת: Cloudflare Pages (חינם), מחובר ל-GitHub**

1. נכנסים ל-dash.cloudflare.com ונרשמים / מתחברים.
2. Workers & Pages > Create > Pages > Connect to Git.
3. מאשרים ל-Cloudflare גישה ל-GitHub ובוחרים את הריפו `ideal-projects`.
4. הגדרות בנייה:
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Save and Deploy. בסוף מתקבלת כתובת בסגנון `https://ideal-projects.pages.dev`.
6. מעכשיו כל מיזוג ל-main מעלה גרסה חדשה אוטומטית.

אפשר גם לחבר כתובת משלך, למשל `app.ideal-p.co.il` (Custom domains בפרויקט ב-Cloudflare).

**אם האפליקציה כבר פורסמה מ-Google AI Studio** (כתובת שמסתיימת ב-`run.app`): גם היא כתובת קבועה ואפשר להשתמש בה,
אבל צריך לוודא ש-AI Studio מושך את השינויים מ-GitHub לפני הפרסום («לבדיקה»).

---

## 2. רישום האפליקציה ב-Microsoft Entra

1. נכנסים ל-https://entra.microsoft.com עם `andrey@ideal-p.co.il`.
2. פותחים **App registrations** (אפשר לחפש את המילים בשורת החיפוש למעלה) > **New registration**.
3. ממלאים:
   - **Name:** `IDEAL פרויקטים – סנכרון` (כל שם)
   - **Supported account types:** *Accounts in this organizational directory only (Single tenant)*
   - **Redirect URI:** בוחרים **Single-page application (SPA)** ומזינים את כתובת האפליקציה עם `/` בסוף,
     למשל `https://ideal-projects.pages.dev/`
4. **Register**.
5. בעמוד **Overview** מעתיקים:
   - **Application (client) ID**
   - **Directory (tenant) ID**
6. **API permissions** > Add a permission > Microsoft Graph > **Delegated permissions** >
   מסמנים **Files.ReadWrite** > Add permissions. (`User.Read` כבר קיים.)
7. לוחצים **Grant admin consent for …** ומאשרים. (אם הכפתור לא זמין, תתבקש לאשר בהתחברות הראשונה.)
8. אם האפליקציה רצה בכמה כתובות (למשל גם בבדיקות מקומיות), מוסיפים כל כתובת תחת
   **Authentication** > Single-page application > Add URI.

אין צורך ב-Client secret.

---

## 3. הפעלה באפליקציה

בכל מכשיר (מחשב וטלפון):

1. פותחים את האפליקציה בכתובת הקבועה.
2. **סנכרון והעברה** > בחלק "סנכרון אוטומטי דרך OneDrive" לוחצים על גלגל השיניים.
3. מדביקים את **מזהה האפליקציה** ו**מזהה הארגון**, ולוחצים **שמור הגדרות**.
   (כתובת ההחזרה שמוצגת שם צריכה להיות בדיוק זו שנרשמה בשלב 2.)
4. **התחבר עם Microsoft** ומתחברים עם `andrey@ideal-p.co.il`.

אפשר גם להגדיר את המזהים פעם אחת באחסון (Cloudflare > Settings > Environment variables):
`VITE_MS_CLIENT_ID` ו-`VITE_MS_TENANT_ID`, ואז לא צריך להזין אותם בכל מכשיר.

---

## איך הסנכרון עובד

- הסנכרון רץ בפתיחה, כמה שניות אחרי כל שינוי, כשחוזרים לאפליקציה וכל 2 דקות.
- בלי אינטרנט ממשיכים לעבוד כרגיל; השינויים נשמרים במכשיר ונשלחים כשהחיבור חוזר.
- בסנכרון הראשון של מכשיר שכבר יש בו נתונים, הנתונים שלו **מתווספים** לנתונים שב-OneDrive (לא נמחקים).
- אם אותו פריט שונה בשני מכשירים לפני שהספיקו להסתנכרן, נשמר השינוי המאוחר יותר, והגרסה השנייה נשמרת
  ברשימה "שינויים שהוחלפו בסנכרון", עם כפתור **החזר**.
- מחיקה במכשיר אחד מוחקת בכל המכשירים. "איפוס וניקוי נתונים" מנקה רק את המכשיר הנוכחי.
- טעינת קובץ גיבוי כשהסנכרון פעיל מוסיפה ומעדכנת נתונים, ולא מוחקת מ-OneDrive.
- מסמכים מצורפים עולים ל-OneDrive כקבצים נפרדים; במכשיר אחר הם יורדים כשלוחצים להוריד.
