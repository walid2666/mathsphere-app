/* How each country's own ministry book prints mathematics, grade by grade: the ONE table that the lessons, the exams, the solver's
   keyboard and the online solver follow. A problem that the pupil enters keeps its OWN symbols and digits: this table only decides what the problem leaves open.
   d: digits 'ar' (٣٢١) or 'en' (321). l: letters 'ar' (س ص، right to left) or 'en' (x y, left to right).
   dec / th: decimal and thousands marks. src: the official book page(s) looked at, as an image (file in the project library, PDF page). Checked 2026-12-30.
   Terms (names of ideas and laws) are not repeated here: the lesson files lessons/<country>/<grade>.js were compared with the same books and hold them. */
(function () {
  'use strict';
  const AR = { d: 'ar', l: 'ar', dir: 'rtl', dec: '٫', th: '٬' }, EN = { d: 'en', l: 'en', dir: 'ltr', dec: '.', th: ',' };
  // [country, grades, notation, source, terms that differ between the countries' books]
  const T = [
    ['eg', 'kg1 kg2 p1 p2 p3 p4 p5 p6', EN, 'كتب الوزارة: Discover KG 2025/26؛ رياضيات الابتدائي 2025/26 و2026/27 (p1t1 60, p2t1 60, p4t1 90, p6t1 60)'],
    ['eg', 'prep1 prep2 prep3', EN, 'الرياضيات للصف الأول الإعدادي، الفصل الثاني، النسخة العربية، ص 26 و76 (x بأرقام 0-9)؛ الثاني 2026 ص 86؛ الثالث 2026/27 ص 26. كتاب الثالث الإعدادي القديم 2025/26 كان بالرموز العربية'],
    ['eg', 'sec1 sec2 sec2-applied sec2-bac sec3-pure sec3-applied sec3-stat', AR, 'الرياضيات الصف الأول الثانوي ف2 2025/26 ص 18 و58 و98؛ البحتة الثاني ص 26 و76؛ تطبيقات الثاني ص 28؛ البحتة الثالث ص 34؛ التطبيقية الثالث ص 36 و106؛ الإحصاء ص 56؛ البكالوريا ج2 ص 28 و58 و98'],
    ['sa', 'kg1 kg2 kg3 p1 p2 p3 p4 p5 p6 m1 m2 m3', AR, 'كتب وزارة التعليم 1447-1448: الثاني ص 60، الثالث ص 60، الخامس ص 70، السادس ص 70، الثاني المتوسط ص 60، الثالث المتوسط ف1 ص 60'],
    ['sa', 'sec1 sec2 sec3', EN, 'كتب وزارة التعليم، التعليم الثانوي نظام المسارات 1447-1448: رياضيات 1 ف1 ص 60 وف2 ص 90، رياضيات 2 ص 59 و90، رياضيات 3 ف1 ص 60 وف2 ص 90'],
    ['kw', 'kg1 kg2 p1 p2 p3 p4 p5 g6 g7 g8 g9', AR, 'كتب وزارة التربية 2026/27: الثاني ص 49، الثالث ص 49، الخامس ص 49، السادس إلى التاسع ص 49'],
    ['kw', 'g10 g10m g11s g12s', EN, 'العاشر ف1 2026/27 ص 49، المسارات 101 ص 39، الحادي عشر علمي ص 57، الثاني عشر علمي ص 57 (الفصل الثاني للعاشر طبعة 2025 ما زال بالرموز العربية؛ لم تصدر طبعة 2027)'],
    ['kw', 'g11a g12a', AR, 'الحادي عشر أدبي ف1 ص 39 و59 ودليل المعلم ف2 ص 59؛ الثاني عشر أدبي ف1 ص 17 و37 و57 ودليل المعلم ف2 ص 59'],
    ['ae', '*', EN, 'الرياضيات، نسخة الإمارات (McGraw Hill)، الطبعة العربية: الثاني ص 71، الثالث ص 69، السادس ص 49، الثامن ص 57، التاسع إلى الثاني عشر ص 71-91'],
    ['qa', '*', EN, 'كتب وزارة التربية والتعليم والتعليم العالي، الفصلان، p1 إلى g12: قورنت صفحة صفحة في 2026-12-27']
  ];
  function of(cc, grade) {
    cc = String(cc || '').toLowerCase(); const g = String(grade || '');
    const r = T.find(q => q[0] === cc && (q[1] === '*' || q[1].split(' ').indexOf(g) >= 0));
    return r ? Object.assign({ cc, grade: g, src: r[3] }, r[2]) : null;
  }
  window.MWNota = { of, rows: T };
})();
