# בנאיPro – פרסום ב-GitHub Pages והפעלת הסנכרון ב-OneDrive

כתובת האפליקציה אחרי הפרסום: **https://heifets87-pixel.github.io/ideal-projects/**

הצעדים, בסדר הזה (מהמחשב):

1. להפוך את הריפו לציבורי.
2. להפעיל GitHub Pages עם מקור GitHub Actions.
3. למזג את ה-Pull Request של GitHub Pages (הבנייה והפרסום רצים לבד).
4. לרשום את האפליקציה ב-Microsoft Entra.
5. להזין את שני המזהים באפליקציה ולהתחבר בכל מכשיר.

מה שמסומן «לבדיקה» – לא הצלחתי לוודא.

---

## מה הופך לציבורי ומה לא

- **ציבורי:** קוד האפליקציה, ההיסטוריה שלו, והאפליקציה עצמה בכתובת שלמעלה.
- **לא ציבורי:** הנתונים שלך. הם נשמרים רק במכשירים שלך וב-OneDrive שלך, ונכנסים אליהם רק עם החשבון שלך.
  מי שיפתח את הכתובת יראה אפליקציה ריקה.
- בריפו ובהיסטוריה שלו לא נמצאו מפתחות, סיסמאות או קבצי `.env` עם ערכים.
- כתובת ה-Gmail שלך מופיעה כמחבר השינויים (commits). היא כבר מופיעה באותה צורה בריפו הציבורי `ideal-pikuach`.

---

## 1. להפוך את הריפו לציבורי

1. נכנסים ל-https://github.com/heifets87-pixel/ideal-projects
2. **Settings** (לשונית למעלה, עם גלגל שיניים).
3. גוללים עד הסוף, לחלק **Danger Zone** > **Change repository visibility** > **Change visibility**.
4. בוחרים **Make public**, מאשרים את ההודעות, ומקלידים את שם הריפו כשמתבקשים.

## 2. להפעיל GitHub Pages

1. באותו ריפו: **Settings** > בתפריט בצד **Pages**.
2. תחת **Build and deployment** > **Source** בוחרים **GitHub Actions**.
3. אין צורך ללחוץ Save; הבחירה נשמרת מיד «לבדיקה».

## 3. מיזוג ופרסום

אחרי המיזוג ל-`main`, GitHub בונה ומפרסם את האפליקציה לבד, תוך כמה דקות.
אפשר לראות את ההתקדמות בלשונית **Actions** של הריפו. כשהשלב מסומן בווי ירוק, פותחים את הכתובת:
https://heifets87-pixel.github.io/ideal-projects/

מעכשיו כל מיזוג ל-`main` מעדכן את האפליקציה לבד.

---

## 4. רישום האפליקציה ב-Microsoft Entra (חינם)

1. נכנסים ל-https://entra.microsoft.com עם חשבון העבודה שלך.
2. בשורת החיפוש למעלה כותבים **App registrations** ופותחים > **New registration**.
3. ממלאים:
   - **Name:** `IDEAL פרויקטים – סנכרון`
   - **Supported account types:** *Accounts in this organizational directory only (Single tenant)*
   - **Redirect URI:** בוחרים **Single-page application (SPA)** ומדביקים **בדיוק**:
     `https://heifets87-pixel.github.io/ideal-projects/`
     (כולל `/` בסוף)
4. **Register**.
5. בעמוד **Overview** מעתיקים:
   - **Application (client) ID**
   - **Directory (tenant) ID**
6. **API permissions** > **Add a permission** > **Microsoft Graph** > **Delegated permissions** >
   מסמנים **Files.ReadWrite** > **Add permissions**. (`User.Read` כבר שם.)
7. **Grant admin consent for …** > **Yes**. אם הכפתור לא זמין, תתבקש לאשר בהתחברות הראשונה.

לא צריך Client secret.

---

## 5. הזנת המזהים והתחברות

**אפשרות א' – בכל מכשיר:**

1. פותחים את https://heifets87-pixel.github.io/ideal-projects/
2. **סנכרון והעברה** > בחלק **סנכרון אוטומטי דרך OneDrive** לוחצים על **גלגל השיניים**.
3. מדביקים **מזהה האפליקציה** (Application ID) ו**מזהה הארגון** (Directory ID) > **שמור הגדרות**.
4. בודקים שה"כתובת להחזרה" שמוצגת שם היא בדיוק `https://heifets87-pixel.github.io/ideal-projects/`.
5. **התחבר עם Microsoft** > מתחברים ומאשרים.

**אפשרות ב' – פעם אחת לכל המכשירים:**

1. בריפו: **Settings** > **Secrets and variables** > **Actions** > לשונית **Variables** > **New repository variable**.
2. מוסיפים שני משתנים:
   - `VITE_MS_CLIENT_ID` = ה-Application ID
   - `VITE_MS_TENANT_ID` = ה-Directory ID
3. **Actions** > **Deploy to GitHub Pages** > **Run workflow** (כדי לבנות מחדש).
4. בכל מכשיר נשאר רק ללחוץ **התחבר עם Microsoft**.

(המזהים האלה אינם סודיים; הם מופיעים ממילא בכל כניסה. הגישה לנתונים מחייבת התחברות לחשבון שלך.)

**בטלפון:** אחרי שהכל עובד, פותחים את הכתובת בדפדפן ובוחרים "הוסף למסך הבית" / "התקן".
אפליקציה שהותקנה בעבר מכתובת אחרת שומרת את הנתונים שלה בנפרד. אם יש בה נתונים, מורידים מהם קובץ גיבוי
(סנכרון והעברה > הורד קובץ גיבוי) וטוענים אותו בכתובת החדשה.

---

## איך הסנכרון עובד

- רץ בפתיחה, כמה שניות אחרי כל שינוי, כשחוזרים לאפליקציה, כשהאינטרנט חוזר וכל 2 דקות.
- בלי אינטרנט ממשיכים לעבוד; השינויים נשמרים במכשיר ונשלחים כשהחיבור חוזר.
- הנתונים ב-OneDrive: `Apps/IDEAL-Projects/ideal-data.json`, ומסמכים מצורפים ב-`Apps/IDEAL-Projects/files`.
- בסנכרון הראשון של מכשיר שכבר יש בו נתונים, הנתונים שלו **מתווספים** (לא נמחקים).
- אם אותו פריט שונה בשני מכשירים לפני שהסתנכרנו, נשמר השינוי המאוחר, והשני מופיע ברשימה
  "שינויים שהוחלפו בסנכרון" עם כפתור **החזר**.
- מחיקה במכשיר אחד מוחקת בכל המכשירים. "איפוס וניקוי נתונים" מנקה רק את המכשיר הנוכחי.

---

## מה לבדוק אחרי ההגדרה

- [ ] האפליקציה נפתחת ב-https://heifets87-pixel.github.io/ideal-projects/ ואפשר להתקין אותה בטלפון.
- [ ] ה-Redirect URI ב-Entra זהה בדיוק לכתובת שמוצגת בהגדרות הסנכרון.
- [ ] אחרי התחברות במחשב נוצרה ב-OneDrive התיקייה `Apps/IDEAL-Projects` עם `ideal-data.json`.
- [ ] פרויקט שנוצר במחשב מופיע בטלפון.
