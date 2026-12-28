(() => {
  // util.js
  var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  async function api(path, { method = "GET", body } = {}) {
    const res = await fetch("/api" + path, {
      method,
      headers: body !== void 0 ? { "Content-Type": "application/json" } : {},
      body: body !== void 0 ? JSON.stringify(body) : void 0,
      credentials: "same-origin"
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
    }
    if (!res.ok) {
      const err = new Error(data?.error || "\uC694\uCCAD\uC744 \uCC98\uB9AC\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694.");
      err.status = res.status;
      throw err;
    }
    return data;
  }
  var jo = (name, withFinal, without) => {
    const s = String(name ?? ""), c = s.charCodeAt(s.length - 1);
    const final = c >= 44032 && c <= 55203 ? (c - 44032) % 28 !== 0 : false;
    return s + (final ? withFinal : without);
  };
  var fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return `${d.getMonth() + 1}\uC6D4 ${d.getDate()}\uC77C`;
  };
  var fmtDay = (ymd) => {
    const [y, m, d] = ymd.split("-").map(Number);
    const w = "\uC77C\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    return `${m}\uC6D4 ${d}\uC77C (${w})`;
  };

  // guide.js
  var STEPS = ["\uC2DC\uC791", "\uC785\uB825", "\uACB0\uACFC", "\uC9C0\uC6D0\uACC4\uD68D", "\uD655\uC778"];
  var IDX = [
    {
      k: "fsiq",
      n: "\uC804\uCCB4 \uC9C0\uB2A5\uC9C0\uC218",
      short: "\uC804\uCCB4",
      what: "\uC5EC\uB7EC \uC9C0\uD45C\uB97C \uD558\uB098\uC758 \uC22B\uC790\uB85C \uC694\uC57D\uD55C \uAC12\uC785\uB2C8\uB2E4. \uC544\uC774\uC758 \uBAA8\uB4E0 \uBAA8\uC2B5\uC744 \uB300\uD45C\uD558\uC9C0\uB294 \uC54A\uC2B5\uB2C8\uB2E4.",
      daily: "\uC9C0\uD45C\uB9C8\uB2E4 \uC810\uC218\uAC00 \uB2E4\uB974\uBA74 \uD558\uB098\uC758 \uC22B\uC790\uAC00 \uAC01\uAC01\uC758 \uAC15\uC810\uACFC \uC5B4\uB824\uC6C0\uC744 \uAC00\uB9B4 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uC774 \uC22B\uC790 \uD558\uB098\uB85C \uC544\uC774\uC758 \uB2A5\uB825\uC774\uB098 \uC9C4\uB85C, \uACBD\uACC4\uC120 \uC9C0\uB2A5 \uC5EC\uBD80\uB97C \uC815\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC9C0\uD45C\uBCC4 \uC810\uC218\uC640 \uC0DD\uD65C \uBAA8\uC2B5\uC744 \uD568\uAED8 \uBD05\uB2C8\uB2E4."
    },
    {
      k: "vci",
      n: "\uC5B8\uC5B4\uC774\uD574",
      short: "\uC5B8\uC5B4\uC774\uD574",
      what: "\uB0B1\uB9D0\uC758 \uB73B\uC744 \uC54C\uACE0 \uB9D0\uB85C \uC0DD\uAC01\uC744 \uC124\uBA85\uD558\uB294 \uD798\uACFC \uAD00\uB828\uB41C \uC9C0\uD45C\uC785\uB2C8\uB2E4.",
      daily: "\uC124\uBA85\uC744 \uB4E3\uACE0 \uC774\uD574\uD558\uAE30, \uB0B1\uB9D0 \uB73B \uD30C\uC545\uD558\uAE30, \uC790\uAE30 \uC0DD\uAC01\uC744 \uB9D0\uB85C \uD480\uAE30 \uAC19\uC740 \uC7A5\uBA74\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uB9D0\uC744 \uC798\uD558\uB294 \uAC83\uACFC \uB0B4\uC6A9\uC744 \uC815\uD655\uD788 \uC774\uD574\uD558\uB294 \uAC83\uC740 \uB2E4\uB97C \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC544\uC774\uAC00 \uC774\uD574\uD588\uB294\uC9C0 \uB418\uBB3B\uB294 \uD655\uC778\uC774 \uB3C4\uC6C0\uC774 \uB429\uB2C8\uB2E4."
    },
    {
      k: "vsi",
      n: "\uC2DC\uACF5\uAC04",
      short: "\uC2DC\uACF5\uAC04",
      what: "\uBAA8\uC591\uACFC \uACF5\uAC04 \uAD00\uACC4\uB97C \uBCF4\uACE0 \uB9DE\uCD94\uAC70\uB098 \uAD6C\uC131\uD558\uB294 \uD798\uACFC \uAD00\uB828\uB41C \uC9C0\uD45C\uC785\uB2C8\uB2E4.",
      daily: "\uB3C4\uD615, \uC9C0\uB3C4, \uADF8\uB9BC \uC790\uB8CC \uC77D\uAE30, \uBB3C\uAC74 \uBC30\uCE58 \uAC19\uC740 \uC7A5\uBA74\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uC2DC\uAC01 \uC790\uB8CC\uB97C \uC798 \uB2E4\uB8EC\uB2E4\uACE0 \uD574\uC11C \uBAA8\uB4E0 \uD559\uC2B5\uC774 \uC26C\uC6B4 \uAC83\uC740 \uC544\uB2D9\uB2C8\uB2E4. \uAC15\uC810\uC740 \uC9C0\uC6D0 \uBC29\uBC95\uC5D0 \uD65C\uC6A9\uD574 \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    },
    {
      k: "fri",
      n: "\uC720\uB3D9\uCD94\uB860",
      short: "\uC720\uB3D9\uCD94\uB860",
      what: "\uC0C8\uB85C\uC6B4 \uBB38\uC81C\uC5D0\uC11C \uADDC\uCE59\uC774\uB098 \uAD00\uACC4\uB97C \uCC3E\uC544\uB0B4\uB294 \uD798\uACFC \uAD00\uB828\uB41C \uC9C0\uD45C\uC785\uB2C8\uB2E4.",
      daily: "\uCC98\uC74C \uBCF4\uB294 \uBB38\uC81C \uD480\uAE30, \uADDC\uCE59 \uCC3E\uAE30, \uC0C1\uD669\uC5D0 \uB9DE\uAC8C \uBC29\uBC95\uC744 \uBC14\uAFB8\uB294 \uC7A5\uBA74\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uC775\uC219\uD55C \uBC29\uBC95\uC740 \uC798 \uC4F0\uB2E4\uAC00 \uC0C8 \uC0C1\uD669\uC5D0\uC11C\uB294 \uB3C4\uC6C0\uC774 \uB354 \uD544\uC694\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC608\uC2DC\uB97C \uD568\uAED8 \uBCF4\uC5EC \uC8FC\uB294 \uBC29\uC2DD\uC744 \uC2DC\uB3C4\uD574 \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    },
    {
      k: "wmi",
      n: "\uC791\uC5C5\uAE30\uC5B5",
      short: "\uC791\uC5C5\uAE30\uC5B5",
      what: "\uC815\uBCF4\uB97C \uC7A0\uC2DC \uBA38\uB9AC\uC5D0 \uBD99\uC7A1\uACE0 \uB2E4\uB8E8\uB294 \uD798\uACFC \uAD00\uB828\uB41C \uC9C0\uD45C\uC785\uB2C8\uB2E4.",
      daily: "\uC5EC\uB7EC \uB2E8\uACC4\uC758 \uC9C0\uC2DC \uB530\uB974\uAE30, \uC554\uC0B0, \uB4E4\uC740 \uB0B4\uC6A9 \uAE30\uC5B5\uD558\uBA70 \uC801\uAE30 \uAC19\uC740 \uC7A5\uBA74\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uC9C0\uC2DC\uB97C \uC790\uC8FC \uB193\uCE58\uB294 \uC774\uC720\uB294 \uC791\uC5C5\uAE30\uC5B5 \uC678\uC5D0\uB3C4 \uC8FC\uC758\uC9D1\uC911, \uD53C\uB85C, \uBD88\uC548, \uC9C0\uC2DC\uC758 \uAE38\uC774 \uB4F1 \uC5EC\uB7EC \uAC00\uC9C0\uC77C \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    },
    {
      k: "psi",
      n: "\uCC98\uB9AC\uC18D\uB3C4",
      short: "\uCC98\uB9AC\uC18D\uB3C4",
      what: "\uAC04\uB2E8\uD55C \uACFC\uC81C\uB97C \uB208\uACFC \uC190\uC73C\uB85C \uBE60\uB974\uACE0 \uC815\uD655\uD558\uAC8C \uCC98\uB9AC\uD558\uB294 \uD798\uACFC \uAD00\uB828\uB41C \uC9C0\uD45C\uC785\uB2C8\uB2E4.",
      daily: "\uD544\uAE30, \uBCA0\uAEF4 \uC4F0\uAE30, \uC2DC\uAC04 \uC81C\uD55C\uC774 \uC788\uB294 \uACFC\uC81C \uAC19\uC740 \uC7A5\uBA74\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      care: "\uCC9C\uCC9C\uD788 \uD558\uB294 \uC544\uC774\uAC00 \uC774\uD574\uB97C \uBABB \uD558\uB294 \uAC83\uC740 \uC544\uB2D9\uB2C8\uB2E4. \uC2DC\uAC04 \uC555\uBC15\uC744 \uC904\uC774\uBA74 \uC2E4\uB825\uC774 \uB354 \uC798 \uB4DC\uB7EC\uB0A0 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
    }
  ];
  var OBS = [
    { id: "o1", t: "\uC5EC\uB7EC \uB2E8\uACC4\uB85C \uB9D0\uD558\uBA74 \uC911\uAC04\uC744 \uC78A\uC5B4\uBC84\uB824\uC694" },
    { id: "o2", t: "\uC624\uB798 \uC549\uC544 \uC9D1\uC911\uD558\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694" },
    { id: "o3", t: "\uC219\uC81C\uB098 \uC900\uBE44\uBB3C\uC744 \uC2A4\uC2A4\uB85C \uCC59\uAE30\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694" },
    { id: "o4", t: "\uC0C8\uB85C\uC6B4 \uADDC\uCE59\uC774\uB098 \uBC29\uBC95\uC744 \uC775\uD788\uB294 \uB370 \uC2DC\uAC04\uC774 \uAC78\uB824\uC694" },
    { id: "o5", t: "\uAE00\uC4F0\uAE30\uB098 \uBCA0\uAEF4 \uC4F0\uAE30\uC5D0 \uC2DC\uAC04\uC774 \uC624\uB798 \uAC78\uB824\uC694" },
    { id: "o6", t: "\uB9D0\uC740 \uC798\uD558\uB294\uB370 \uAE00\uC774\uB098 \uBB38\uC81C\uB85C \uD480\uBA74 \uC5B4\uB824\uC6CC\uD574\uC694" },
    { id: "o7", t: "\uCE5C\uAD6C\uC640 \uB180\uC774 \uADDC\uCE59\uC744 \uB530\uB77C\uAC00\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694" }
  ];
  var SUG = {
    o1: [
      { w: "\uAC00\uC815", g: "\uD55C \uBC88\uC5D0 \uD55C\uB450 \uB2E8\uACC4\uC529 \uC9C0\uC2DC\uB97C \uB4E3\uACE0 \uD574\uB0B8\uB2E4", a: "\uAE34 \uC9C0\uC2DC\uB294 \uB098\uB204\uC5B4 \uB9D0\uD558\uACE0, \uC9E7\uC740 \uBA54\uBAA8\uB098 \uADF8\uB9BC \uCE74\uB4DC\uB97C \uD568\uAED8 \uBCF4\uC5EC \uC900\uB2E4. \uC544\uC774\uAC00 \uC790\uAE30 \uB9D0\uB85C \uB2E4\uC2DC \uB9D0\uD574 \uBCF4\uAC8C \uD55C\uB2E4.", o: "\uC9C0\uC2DC\uB97C \uB05D\uAE4C\uC9C0 \uB530\uB978 \uD69F\uC218" },
      { w: "\uD559\uAD50", g: "\uC218\uC5C5 \uC911 \uC9C0\uC2DC\uB97C \uB193\uCE58\uC9C0 \uC54A\uB294\uB2E4", a: "\uC9C0\uC2DC\uB97C \uB9D0\uB85C\uB9CC \uD558\uC9C0 \uC54A\uACE0 \uCE60\uD310\uC774\uB098 \uCE74\uB4DC\uC5D0 \uD568\uAED8 \uC801\uC5B4 \uB2EC\uB77C\uACE0 \uB2F4\uC784\uAD50\uC0AC\uC640 \uD611\uC758\uD55C\uB2E4.", o: "\uC9C0\uC2DC\uB97C \uB2E4\uC2DC \uBB3C\uC740 \uD69F\uC218, \uACFC\uC81C \uC644\uC131\uB3C4" }
    ],
    o2: [{ w: "\uAC00\uC815", g: "\uC9E7\uC740 \uC2DC\uAC04 \uC9D1\uC911\uD558\uACE0 \uC26C\uB294 \uD328\uD134\uC744 \uB9CC\uB4E0\uB2E4", a: "10~15\uBD84 \uACFC\uC81C \uD6C4 3\uBD84 \uC26C\uB294 \uD2C0\uC744 \uC815\uD558\uACE0 \uD0C0\uC774\uBA38\uB85C \uB208\uC5D0 \uBCF4\uC774\uAC8C \uD55C\uB2E4.", o: "\uD55C \uBC88\uC5D0 \uC9D1\uC911\uD55C \uC2DC\uAC04" }],
    o3: [
      { w: "\uAC00\uC815", g: "\uAC00\uBC29 \uC2F8\uAE30\uB97C \uCCB4\uD06C \uCE74\uB4DC\uB85C \uC2A4\uC2A4\uB85C \uD55C\uB2E4", a: "\uC900\uBE44\uBB3C \uADF8\uB9BC \uCCB4\uD06C \uCE74\uB4DC\uB97C \uD604\uAD00\uC5D0 \uBD99\uC774\uACE0 \uD655\uC778\uD560 \uB54C \uD568\uAED8 \uD45C\uC2DC\uD55C\uB2E4.", o: "\uBE60\uB728\uB9B0 \uC900\uBE44\uBB3C \uAC1C\uC218" },
      { w: "\uC13C\uD130", g: "\uACFC\uC81C\uB97C \uC791\uC740 \uB2E8\uACC4\uB85C \uB098\uB208\uB2E4", a: "\uD558\uB8E8 \uACFC\uC81C\uB97C \uC138 \uCE78\uC73C\uB85C \uB098\uB208 \uACC4\uD68D\uD45C\uB97C \uD568\uAED8 \uB9CC\uB4E0\uB2E4.", o: "\uACC4\uD68D\uD45C \uC644\uB8CC \uCE78 \uC218" }
    ],
    o4: [{ w: "\uAC00\uC815", g: "\uC0C8\uB85C\uC6B4 \uC77C\uC744 \uC608\uC2DC\uC640 \uD568\uAED8 \uC775\uD78C\uB2E4", a: "\uC0C8 \uADDC\uCE59\uC740 \uBA3C\uC800 \uD574 \uBCF4\uC774\uACE0, \uAC19\uC774 \uD574 \uBCF8 \uB4A4, \uD63C\uC790 \uD574 \uBCF4\uB294 \uC21C\uC11C\uB85C \uC5F0\uC2B5\uD55C\uB2E4. \uAC19\uC740 \uBC29\uBC95\uC744 \uC5EC\uB7EC \uBC88 \uBC18\uBCF5\uD55C\uB2E4.", o: "\uB3C4\uC6C0 \uC5C6\uC774 \uD574\uB0B8 \uD69F\uC218" }],
    o5: [{ w: "\uD559\uAD50", g: "\uC4F0\uAE30 \uBD80\uB2F4\uC744 \uC904\uC774\uACE0 \uB0B4\uC6A9\uC5D0 \uC9D1\uC911\uD55C\uB2E4", a: "\uC4F0\uB294 \uC591\uC774\uB098 \uC2DC\uAC04\uC744 \uC870\uC815\uD558\uACE0, \uD544\uC694\uD558\uBA74 \uB9D0\uB85C \uB2F5\uD558\uAC70\uB098 \uBE48\uCE78 \uCC44\uC6B0\uAE30\uB97C \uD5C8\uC6A9\uD558\uB3C4\uB85D \uD611\uC758\uD55C\uB2E4.", o: "\uACFC\uC81C \uC81C\uCD9C \uC5EC\uBD80, \uC544\uC774\uAC00 \uB290\uB07C\uB294 \uBD80\uB2F4" }],
    o6: [{ w: "\uC13C\uD130", g: "\uB9D0\uB85C \uC544\uB294 \uB0B4\uC6A9\uC744 \uAE00\uB85C \uC62E\uAE30\uB294 \uC5F0\uACB0 \uC5F0\uC2B5", a: "\uBA3C\uC800 \uB9D0\uB85C \uB2F5\uD558\uACE0, \uADF8 \uB9D0\uC744 \uD55C \uBB38\uC7A5\uC529 \uBC1B\uC544 \uC801\uC5B4 \uBCF4\uAC8C \uD55C\uB2E4.", o: "\uB9D0\uACFC \uAE00 \uB2F5\uBCC0\uC758 \uCC28\uC774" }],
    o7: [{ w: "\uC13C\uD130", g: "\uB180\uC774 \uADDC\uCE59\uC744 \uADF8\uB9BC\uC73C\uB85C \uD655\uC778\uD55C\uB2E4", a: "\uADDC\uCE59\uC744 \uADF8\uB9BC \uCE74\uB4DC\uB85C \uB9CC\uB4E4\uC5B4 \uB180\uC774 \uC804\uC5D0 \uD568\uAED8 \uC77D\uACE0, \uB180\uC774 \uB4A4\uC5D0 \uC798\uB41C \uC810 \uD558\uB098\uB97C \uC774\uC57C\uAE30\uD55C\uB2E4.", o: "\uADDC\uCE59\uC744 \uC9C0\uD0A8 \uB180\uC774 \uD69F\uC218" }]
  };
  var BASE = [{ w: "\uAC00\uC815", g: "\uC544\uC774\uC758 \uAC15\uC810 \uD55C \uAC00\uC9C0\uB97C \uB9E4\uC77C \uCC3E\uC544 \uB9D0\uD574 \uC900\uB2E4", a: '\uD558\uB8E8\uC5D0 \uD558\uB098, \uAD6C\uCCB4\uC801\uC778 \uD589\uB3D9\uC744 \uCE6D\uCC2C\uD55C\uB2E4 (\uC608: "\uC21C\uC11C\uB300\uB85C \uC815\uB9AC\uD588\uB124").', o: "\uCE6D\uCC2C\uC744 \uB098\uB208 \uB0A0 \uC218" }];
  var IDXSUG = {
    wmi: { w: "\uAC00\uC815", g: "\uAE30\uC5B5 \uBD80\uB2F4\uC744 \uB208\uC5D0 \uBCF4\uC774\uAC8C \uB35C\uC5B4 \uC900\uB2E4", a: "\uD574\uC57C \uD560 \uC77C\uC744 \uB9D0\uB85C\uB9CC \uD558\uC9C0 \uC54A\uACE0 \uC801\uAC70\uB098 \uADF8\uB824\uC11C \uBCF4\uC774\uB294 \uACF3\uC5D0 \uB454\uB2E4.", o: "\uC2A4\uC2A4\uB85C \uD574\uB0B8 \uC77C\uC758 \uC218" },
    psi: { w: "\uD559\uAD50", g: "\uC2DC\uAC04 \uC555\uBC15\uC744 \uC904\uC778\uB2E4", a: "\uC2DC\uAC04 \uC81C\uD55C\uC774 \uC788\uB294 \uD65C\uB3D9\uC5D0\uC11C \uC5EC\uC720 \uC2DC\uAC04\uC744 \uC8FC\uB294 \uBC29\uBC95\uC744 \uB2F4\uC784\uAD50\uC0AC\uC640 \uC0C1\uC758\uD55C\uB2E4.", o: "\uACFC\uC81C \uC644\uC131 \uC5EC\uBD80" },
    vci: { w: "\uAC00\uC815", g: "\uC774\uD574\uD588\uB294\uC9C0 \uD655\uC778\uD558\uBA70 \uB300\uD654\uD55C\uB2E4", a: '\uC124\uBA85 \uB4A4\uC5D0 "\uBC29\uAE08 \uB4E4\uC740 \uAC78 \uB124 \uB9D0\uB85C \uC774\uC57C\uAE30\uD574 \uC904\uB798?"\uB77C\uACE0 \uBB3B\uB294\uB2E4.', o: "\uD575\uC2EC\uC744 \uB2E4\uC2DC \uB9D0\uD55C \uD69F\uC218" },
    vsi: { w: "\uC13C\uD130", g: "\uADF8\uB9BC\uACFC \uB3C4\uD615\uC744 \uD559\uC2B5\uC5D0 \uD65C\uC6A9\uD55C\uB2E4", a: "\uC124\uBA85\uC744 \uADF8\uB9BC, \uB3C4\uD45C, \uC0C9\uAE54 \uD45C\uC2DC\uB85C \uBC14\uAFD4 \uD568\uAED8 \uBCF8\uB2E4.", o: "\uC2DC\uAC01 \uC790\uB8CC\uB97C \uC4F4 \uB0A0\uC758 \uC774\uD574\uB3C4" },
    fri: { w: "\uC13C\uD130", g: "\uC0C8 \uBB38\uC81C\uC5D0\uC11C \uADDC\uCE59 \uCC3E\uAE30\uB97C \uD568\uAED8 \uC5F0\uC2B5\uD55C\uB2E4", a: '\uCC98\uC74C \uBCF4\uB294 \uBB38\uC81C\uB97C \uD480 \uB54C "\uC5B4\uB5A4 \uADDC\uCE59\uC774 \uBCF4\uC5EC?"\uB97C \uD568\uAED8 \uB9D0\uD574 \uBCF4\uACE0 \uBE44\uC2B7\uD55C \uC608\uB97C \uBC18\uBCF5\uD55C\uB2E4.', o: "\uC0C8 \uBB38\uC81C\uB97C \uC2DC\uC791\uD55C \uBC29\uC2DD" }
  };
  var VERS = [["kwiscv", "K-WISC-V (\uD55C\uAD6D \uC6E9\uC2AC\uB7EC \uC544\uB3D9 \uC9C0\uB2A5\uAC80\uC0AC 5\uD310)"], ["kwiscvi", "K-WISC-IV (4\uD310)"], ["other", "\uB2E4\uB978 \uD310\uBCF8"], ["unknown", "\uC798 \uBAA8\uB974\uACA0\uC5B4\uC694"]];
  var AGES = ["\uCD08\uB4F1 \uC800\uD559\uB144 (\uB9CC 6~8\uC138)", "\uCD08\uB4F1 \uACE0\uD559\uB144 (\uB9CC 9~11\uC138)", "\uC911\uD559\uC0DD (\uB9CC 12~14\uC138)", "\uACE0\uB4F1\uD559\uC0DD (\uB9CC 15~16\uC138)"];
  var CONSENT = [["a", "\uBCF4\uD638\uC790\uAC00 \uAC80\uC0AC \uACB0\uACFC\uB97C \uC13C\uD130\uC640 \uD568\uAED8 \uBCF4\uB294 \uB370 \uB3D9\uC758\uD588\uC5B4\uC694"], ["b", "\uC2E4\uBA85, \uC0DD\uB144\uC6D4\uC77C, \uD559\uAD50\uBA85\uC740 \uC785\uB825\uD558\uC9C0 \uC54A\uC544\uC694"], ["c", "\uC785\uB825\uD55C \uB0B4\uC6A9\uC740 \uC800\uC7A5\uB418\uC9C0 \uC54A\uACE0, \uB85C\uADF8\uC544\uC6C3\uD558\uBA74 \uC9C0\uC6CC\uC9C4\uB2E4\uACE0 \uC548\uB0B4\uD588\uC5B4\uC694"]];
  var QUESTIONS = ["\uC774 \uC810\uC218\uB4E4 \uC0AC\uC774\uC758 \uCC28\uC774\uB294 \uC758\uBBF8 \uC788\uB294 \uCC28\uC774\uC778\uAC00\uC694?", "\uC6B0\uB9AC \uC544\uC774\uC758 \uAC15\uC810\uC740 \uBB34\uC5C7\uC774\uACE0, \uD559\uAD50\uC5D0\uC11C \uC5B4\uB5BB\uAC8C \uD65C\uC6A9\uD560 \uC218 \uC788\uB098\uC694?", "\uAC00\uC815\uC5D0\uC11C \uAC00\uC7A5 \uBA3C\uC800 \uBC14\uAFD4 \uBCFC \uD55C \uAC00\uC9C0\uB294 \uBB34\uC5C7\uC778\uAC00\uC694?", "\uD559\uAD50\uC5D0 \uC5B4\uB5A4 \uC9C0\uC6D0\uC744 \uC694\uCCAD\uD558\uBA74 \uC88B\uC744\uAE4C\uC694?", "\uB2E4\uC74C \uAC80\uC0AC\uB098 \uC7AC\uC0C1\uB2F4\uC740 \uC5B8\uC81C\uAC00 \uC88B\uC744\uAE4C\uC694?"];
  var plus14 = () => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  };
  var blank = (staff) => ({
    step: 0,
    consent: {},
    ver: "",
    date: "",
    age: "",
    alias: "",
    score: {},
    obs: {},
    plan: [],
    pf: { where: staff ? "\uC13C\uD130" : "\uAC00\uC815", check: "", goal: "", act: "", obs: "" },
    errs: {},
    added: {},
    copied: "",
    sl: []
  });
  function createGuide({ isStaff: isStaff2, render: render2, toast: toast2 }) {
    let W = blank(isStaff2());
    const consentOk = () => !isStaff2() || CONSENT.every(([k]) => W.consent[k]);
    const hasData = () => W.ver || W.date || W.age || W.alias || Object.keys(W.score).length || W.plan.length || Object.values(W.obs).some(Boolean);
    function validate() {
      const e = {};
      if (!W.ver) e.ver = "\uAC80\uC0AC \uD310\uBCF8\uC744 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.";
      if (!W.date) e.date = "\uAC80\uC0AC \uC2E4\uC2DC\uC77C\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.";
      if (!W.age) e.age = "\uC5F0\uB839\uB300\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.";
      const keys = Object.keys(W.score);
      if (!keys.length) e.score = "\uC810\uC218\uB97C \uD55C \uAC00\uC9C0 \uC774\uC0C1 \uC785\uB825\uD574 \uC8FC\uC138\uC694.";
      else if (keys.some((k) => !Number.isInteger(W.score[k]) || W.score[k] < 40 || W.score[k] > 160)) e.score = "\uC810\uC218\uB294 40\uC5D0\uC11C 160 \uC0AC\uC774\uC758 \uC815\uC218\uB85C \uC785\uB825\uD574 \uC8FC\uC138\uC694. \uBCF4\uACE0\uC11C\uC758 \uC22B\uC790\uB97C \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694.";
      W.errs = e;
      return !Object.keys(e).length;
    }
    function chart() {
      const rows = IDX.filter((x) => W.score[x.k] != null);
      const Wd = 360, L = 74, R = 34, rh = 36, T = 30, H = T + rows.length * rh + 28, lo = 40, hi = 160;
      const X = (v) => L + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (Wd - L - R);
      let s = `<svg viewBox="0 0 ${Wd} ${H}" role="img" aria-label="\uC785\uB825\uD55C \uC9C0\uD45C \uC810\uC218 \uB9C9\uB300\uADF8\uB798\uD504">`;
      [40, 70, 100, 130, 160].forEach((t) => {
        s += `<line x1="${X(t)}" y1="${T - 6}" x2="${X(t)}" y2="${H - 24}" stroke="var(--line)" ${t === 100 ? 'stroke-width="2" stroke-dasharray="5 4"' : ""}/><text x="${X(t)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--muted)">${t}</text>`;
      });
      s += `<text x="${X(100)}" y="${T - 12}" text-anchor="middle" font-size="12" fill="var(--muted)">\uAE30\uC900\uC120 100</text>`;
      rows.forEach((x, i) => {
        const y = T + i * rh, v = W.score[x.k];
        s += `<text x="${L - 8}" y="${y + 19}" text-anchor="end" font-size="13" fill="var(--ink)">${x.short}</text><rect x="${L}" y="${y + 5}" width="${Math.max(2, X(v) - L)}" height="20" rx="4" fill="var(--acc)"/><text x="${Math.min(X(v) + 6, Wd - R + 4)}" y="${y + 20}" font-size="13" font-weight="700" fill="var(--ink)">${v}</text>`;
      });
      return s + "</svg>";
    }
    function suggestions() {
      const out = [], seen = /* @__PURE__ */ new Set();
      const add = (s) => {
        const k = s.w + s.g;
        if (!seen.has(k)) {
          seen.add(k);
          out.push(s);
        }
      };
      OBS.forEach((o) => {
        if (W.obs[o.id]) (SUG[o.id] || []).forEach(add);
      });
      ["wmi", "psi", "vci", "vsi", "fri"].forEach((k) => {
        if (W.score[k] != null && out.length < 8) add(IDXSUG[k]);
      });
      BASE.forEach(add);
      return out;
    }
    function summary() {
      const vname = { kwiscv: "K-WISC-V", kwiscvi: "K-WISC-IV", other: "\uB2E4\uB978 \uD310\uBCF8", unknown: "\uD655\uC778 \uD544\uC694" }[W.ver] || "\uBBF8\uC785\uB825";
      let t = `[\uC6E9\uC2AC\uB7EC \uACB0\uACFC \uC815\uB9AC \xB7 ${W.alias || "\uC774\uB984 \uC5C6\uC74C"}]
\uAC80\uC0AC \uD310\uBCF8 ${vname} \xB7 \uC2E4\uC2DC\uC77C ${W.date || "\uBBF8\uC785\uB825"} \xB7 ${W.age || "\uC5F0\uB839\uB300 \uBBF8\uC785\uB825"}

`;
      t += "\uC785\uB825\uD55C \uC9C0\uD45C \uC810\uC218\n" + (IDX.filter((x) => W.score[x.k] != null).map((x) => `- ${x.n}: ${W.score[x.k]}`).join("\n") || "- \uC5C6\uC74C") + "\n\n";
      const ob = OBS.filter((o) => W.obs[o.id]).map((o) => "- " + o.t);
      t += "\uC77C\uC0C1\uC5D0\uC11C \uAD00\uCC30\uD55C \uBAA8\uC2B5\n" + (ob.join("\n") || "- \uC120\uD0DD \uC5C6\uC74C") + "\n\n\uC9C0\uC6D0\uACC4\uD68D\n";
      t += W.plan.length ? W.plan.map((p, i) => `${i + 1}) [${p.w}] ${p.g}
   \uD589\uB3D9: ${p.a}
   \uAD00\uCC30: ${p.o || "-"} / \uC810\uAC80\uC77C: ${p.c || "-"}`).join("\n") : "- \uC544\uC9C1 \uC5C6\uC74C";
      return t + "\n\n\u203B \uC774 \uC815\uB9AC\uB294 \uC9C4\uB2E8\uC774 \uC544\uB2D9\uB2C8\uB2E4. \uC810\uC218\uC758 \uC758\uBBF8\uB294 \uAC80\uC0AC\uB97C \uC2E4\uC2DC\uD55C \uC804\uBB38\uAC00\uC640 \uD655\uC778\uD558\uC138\uC694.";
    }
    function view() {
      const staff = isStaff2(), locked = !consentOk();
      const steps = `<div class="wg-steps" aria-label="\uC9C4\uD589 \uB2E8\uACC4">${STEPS.map((t, i) => `<button data-act="wgGo" data-arg="${i}" ${W.step === i ? 'aria-current="step"' : ""} ${locked && i > 0 ? "disabled" : ""}>${i + 1}. ${t}</button>`).join("")}</div>`;
      let body = "";
      if (W.step === 0) {
        body = `<h3 class="title">\uAC80\uC0AC \uACB0\uACFC\uB97C \uC774\uD574\uD558\uACE0, \uC544\uC774\uC5D0\uAC8C \uD544\uC694\uD55C \uC9C0\uC6D0\uC744 \uCC3E\uC544\uBCF4\uC138\uC694.</h3>
      <p class="lead">\uC6E9\uC2AC\uB7EC \uAC80\uC0AC \uBCF4\uACE0\uC11C\uC758 \uC810\uC218\uAC00 \uBB34\uC5C7\uC744 \uB73B\uD558\uB294\uC9C0 \uC26C\uC6B4 \uB9D0\uB85C \uD480\uACE0, \uAC00\uC815\xB7\uD559\uAD50\xB7\uC13C\uD130\uC5D0\uC11C \uD574 \uBCFC \uC9C0\uC6D0\uACC4\uD68D\uC744 \uD568\uAED8 \uB9CC\uB4ED\uB2C8\uB2E4. ${staff ? "\uC0C1\uB2F4\uD560 \uB54C \uBCF4\uD638\uC790\uC640 \uAC19\uC740 \uD654\uBA74\uC744 \uBCF4\uBA70 \uC4F0\uC138\uC694." : "\uC13C\uD130 \uC120\uC0DD\uB2D8\uACFC \uAC19\uC740 \uC774\uD574\uB97C \uBC14\uD0D5\uC73C\uB85C \uC774\uC57C\uAE30\uD560 \uC218 \uC788\uC5B4\uC694."}</p>
      ${staff ? `<div class="card"><h3>\uBCF4\uD638\uC790\uC640 \uD568\uAED8 \uC4F0\uAE30 \uC804\uC5D0 \uD655\uC778\uD574\uC694</h3><div class="checks" style="margin-top:10px">${CONSENT.map(([k, t]) => `<label class="checkrow"><input type="checkbox" data-wg="consent.${k}" data-rerender="1" ${W.consent[k] ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></div>` : ""}
      <div class="btn-row"><button class="btn" data-act="wgGo" data-arg="1" ${locked ? "disabled" : ""}>\uACB0\uACFC \uC785\uB825\uD558\uAE30</button><button class="btn ghost" data-act="wgDemo">\uAC00\uC0C1 \uC0AC\uB840\uB85C \uCCB4\uD5D8\uD558\uAE30</button></div>
      ${locked ? '<p class="muted small" style="margin:0">\uC138 \uAC00\uC9C0\uB97C \uBAA8\uB450 \uD655\uC778\uD558\uBA74 \uC785\uB825\uD560 \uC218 \uC788\uC5B4\uC694. \uAC00\uC0C1 \uC0AC\uB840 \uCCB4\uD5D8\uC740 \uBC14\uB85C \uD560 \uC218 \uC788\uC5B4\uC694.</p>' : ""}
      <div class="card"><h3>\uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C</h3><p class="muted small" style="margin:0">\uC9C0\uD45C\uB9C8\uB2E4 \uBB34\uC5C7\uC744 \uC0B4\uD3B4\uBCF4\uB294\uC9C0, \uC77C\uC0C1\uC5D0\uC11C \uC5B4\uB5A4 \uBAA8\uC2B5\uACFC \uAD00\uB828\uB420 \uC218 \uC788\uB294\uC9C0 \uC124\uBA85\uD574\uC694.</p></div>
      <div class="card"><h3>\uD574\uC11D\uC758 \uD55C\uACC4\uB3C4 \uD568\uAED8</h3><p class="muted small" style="margin:0">\uC810\uC218\uB9CC\uC73C\uB85C \uC544\uC774\uC758 \uB2A5\uB825\uC774\uB098 \uC55E\uB0A0\uC744 \uB2E8\uC815\uD558\uC9C0 \uC54A\uC544\uC694. \uD655\uC815\uD558\uC9C0 \uC54A\uB294 \uBD80\uBD84\uC744 \uBD84\uBA85\uD788 \uC54C\uB824 \uB4DC\uB824\uC694.</p></div>
      <div class="card"><h3>\uD589\uB3D9\uC73C\uB85C \uC774\uC5B4\uC9C0\uB294 \uACC4\uD68D</h3><p class="muted small" style="margin:0">\uBAA9\uD45C, \uAD6C\uCCB4\uC801\uC778 \uD589\uB3D9, \uAD00\uCC30\uD560 \uBCC0\uD654, \uC810\uAC80\uC77C\uC744 \uC801\uC5B4 \uAC00\uC815\uACFC \uC13C\uD130\uAC00 \uD568\uAED8 \uD655\uC778\uD574\uC694.</p></div>
      <div class="notice"><b>\uAF2D \uC77D\uC5B4 \uC8FC\uC138\uC694.</b> \uC774 \uAE30\uB2A5\uC740 \uC9C4\uB2E8\uC774\uB098 \uAC80\uC0AC\uB97C \uB300\uC2E0\uD558\uC9C0 \uC54A\uC544\uC694. \uACBD\uACC4\uC120 \uC9C0\uB2A5 \uC5EC\uBD80\uB97C \uD310\uC815\uD558\uC9C0 \uC54A\uC73C\uBA70, \uC124\uBA85\uC740 \uC77C\uBC18\uC801\uC778 \uC548\uB0B4\uC608\uC694. \uD574\uC11D\uC740 \uAC80\uC0AC\uB97C \uC2E4\uC2DC\uD55C \uC804\uBB38\uAC00\uC640 \uC0C1\uC758\uD574 \uC8FC\uC138\uC694. \uC774\uB984, \uC0DD\uB144\uC6D4\uC77C, \uD559\uAD50\uBA85\uC740 \uBC1B\uC9C0 \uC54A\uACE0, \uC785\uB825\uD55C \uB0B4\uC6A9\uC740 \uC774 \uD654\uBA74\uC5D0\uC11C\uB9CC \uC4F0\uC5EC\uC694. \uC11C\uBC84\uB85C \uBCF4\uB0B4\uAC70\uB098 \uC800\uC7A5\uD558\uC9C0 \uC54A\uC544\uC694.</div>`;
      } else if (W.step === 1) {
        const e = W.errs;
        body = `<h3 class="title">\uAC80\uC0AC \uC815\uBCF4\uC640 \uC810\uC218 \uC785\uB825</h3>
      <p class="lead">\uBCF4\uACE0\uC11C\uC5D0 \uC801\uD78C \uAC12\uC744 \uADF8\uB300\uB85C \uC62E\uACA8 \uC801\uC5B4 \uC8FC\uC138\uC694. \uBAA8\uB974\uB294 \uC810\uC218\uB294 \uBE44\uC6CC \uB450\uC5B4\uB3C4 \uB3FC\uC694. \uACB0\uACFC\uC9C0 \uC0AC\uC9C4\uC774\uB098 \uD30C\uC77C\uC740 \uC62C\uB9AC\uC9C0 \uC54A\uC544\uC694.</p>
      <div class="card form">
        <div class="field"><label for="wg-ver">\uAC80\uC0AC \uD310\uBCF8 <span class="hint">(\uBCF4\uACE0\uC11C \uCCAB \uC7A5\uC5D0\uC11C \uD655\uC778)</span></label>
          <select class="inp" id="wg-ver" data-wg="ver"><option value="">\uC120\uD0DD\uD574 \uC8FC\uC138\uC694</option>${VERS.map(([v, t]) => `<option value="${v}" ${W.ver === v ? "selected" : ""}>${t}</option>`).join("")}</select><div class="err">${e.ver || ""}</div></div>
        <div class="field"><label for="wg-date">\uAC80\uC0AC \uC2E4\uC2DC\uC77C</label><input class="inp" type="date" id="wg-date" data-wg="date" value="${esc(W.date)}"><div class="err">${e.date || ""}</div></div>
        <div class="field"><label for="wg-age">\uC544\uB3D9 \uC5F0\uB839\uB300</label>
          <select class="inp" id="wg-age" data-wg="age"><option value="">\uC120\uD0DD\uD574 \uC8FC\uC138\uC694</option>${AGES.map((x) => `<option ${W.age === x ? "selected" : ""}>${x}</option>`).join("")}</select><div class="err">${e.age || ""}</div></div>
        <div class="field"><label for="wg-alias">\uBD80\uB974\uB294 \uC774\uB984 <span class="hint">(\uBCC4\uBA85, \uC2E4\uBA85 \uC4F0\uC9C0 \uC54A\uAE30)</span></label><input class="inp" id="wg-alias" data-wg="alias" maxlength="12" placeholder="\uC608: \uD558\uB298\uC774" value="${esc(W.alias)}"></div>
      </div>
      <div class="card"><h3>\uC9C0\uD45C \uC810\uC218</h3><p class="muted small" style="margin:0 0 12px">\uBCF4\uACE0\uC11C\uC758 \uD569\uC131\uC810\uC218(\uC9C0\uD45C\uC810\uC218) \uCE78\uC5D0 \uC801\uD78C \uC22B\uC790\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694. \uAC00\uB2A5\uD55C \uBC94\uC704\uB294 40~160\uC774\uC5D0\uC694.</p>
        <div class="grid2">${IDX.map((x) => `<div class="field"><label for="wg-${x.k}">${x.n}</label><input class="inp" type="number" inputmode="numeric" min="40" max="160" id="wg-${x.k}" data-wg="score.${x.k}" value="${W.score[x.k] ?? ""}"></div>`).join("")}</div>
        <div class="err" style="margin-top:8px">${e.score || ""}</div></div>
      <div class="card"><h3>\uC77C\uC0C1\uC5D0\uC11C \uAD00\uCC30\uD55C \uBAA8\uC2B5</h3><p class="muted small" style="margin:0 0 12px">\uD574\uB2F9\uD558\uB294 \uAC83\uC744 \uACE8\uB77C \uC8FC\uC138\uC694. \uC9C0\uC6D0 \uC544\uC774\uB514\uC5B4\uB97C \uACE0\uB97C \uB54C\uB9CC \uCC38\uACE0\uD558\uACE0, \uC810\uC218\uC640 \uC5F0\uACB0\uD574 \uC6D0\uC778\uC744 \uB2E8\uC815\uD558\uC9C0 \uC54A\uC544\uC694.</p>
        <div class="checks">${OBS.map((o) => `<label class="checkrow"><input type="checkbox" data-wg="obs.${o.id}" ${W.obs[o.id] ? "checked" : ""}><span>${o.t}</span></label>`).join("")}</div></div>
      <div class="btn-row"><button class="btn" data-act="wgResult">\uC26C\uC6B4 \uC124\uBA85 \uBCF4\uAE30</button><button class="btn ghost" data-act="wgClear">\uC785\uB825 \uC9C0\uC6B0\uAE30</button></div>`;
      } else if (W.step === 2) {
        const has = W.ver && Object.keys(W.score).length;
        body = `<h3 class="title">${W.alias ? esc(W.alias) + "\uC758 " : ""}\uC26C\uC6B4 \uB9D0\uB85C \uBCF4\uB294 \uACB0\uACFC</h3>`;
        if (!has) body += `<div class="card center-text"><p class="muted">\uBA3C\uC800 \uAC80\uC0AC \uC815\uBCF4\uC640 \uC810\uC218\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.</p><button class="btn" data-act="wgGo" data-arg="1">\uC785\uB825\uD558\uB7EC \uAC00\uAE30</button></div>`;
        else if (W.ver === "unknown" || W.ver === "other") body += `<div class="notice"><b>\uD310\uBCF8\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.</b> \uAC80\uC0AC \uD310\uBCF8\uC5D0 \uB530\uB77C \uC9C0\uD45C\uC758 \uAD6C\uC131\uACFC \uC810\uC218\uC758 \uC758\uBBF8\uAC00 \uB2EC\uB77C\uC694. \uD310\uBCF8\uC774 \uD655\uC778\uB418\uC9C0 \uC54A\uC73C\uBA74 \uC810\uC218\uB97C \uD574\uC124\uD558\uC9C0 \uC54A\uC544\uC694. \uBCF4\uACE0\uC11C \uCCAB \uC7A5\uC774\uB098 \uAC80\uC0AC\uB97C \uC2E4\uC2DC\uD55C \uAE30\uAD00\uC5D0\uC11C \uD310\uBCF8\uC744 \uD655\uC778\uD55C \uB4A4 \uB2E4\uC2DC \uC785\uB825\uD574 \uC8FC\uC138\uC694.</div><button class="btn" data-act="wgGo" data-arg="1">\uC785\uB825\uC73C\uB85C \uB3CC\uC544\uAC00\uAE30</button>`;
        else {
          body += `<div class="notice"><b>\uC77D\uAE30 \uC804\uC5D0.</b> \uC544\uB798 \uC124\uBA85\uC740 \uC77C\uBC18\uC801\uC778 \uC548\uB0B4\uC608\uC694. \uC810\uC218 \uB192\uB0AE\uC774\uC758 \uCC28\uC774\uAC00 \uC758\uBBF8 \uC788\uB294\uC9C0, \uC544\uC774\uC5D0\uAC8C \uC5B4\uB5A4 \uB73B\uC778\uC9C0\uB294 \uAC80\uC0AC\uB97C \uC2E4\uC2DC\uD55C \uC804\uBB38\uAC00\uAC00 \uD655\uC778\uD574\uC57C \uD574\uC694. \uC774 \uD654\uBA74\uC740 \uC9C4\uB2E8\uC774\uB098 \uD310\uC815\uC744 \uD558\uC9C0 \uC54A\uC544\uC694.</div>
        <div class="card"><h3>\uC785\uB825\uD55C \uC810\uC218 \uD55C\uB208\uC5D0 \uBCF4\uAE30</h3><div class="chartbox">${chart()}</div>
        <p class="muted small" style="margin:8px 0 0">\uC810\uC120\uC740 \uC9C0\uD45C\uC810\uC218\uC758 \uAE30\uC900\uAC12 100\uC774\uC5D0\uC694. \uB9C9\uB300 \uAE38\uC774\uB294 \uC785\uB825\uD55C \uC22B\uC790\uB97C \uADF8\uB300\uB85C \uBCF4\uC5EC \uC904 \uBFD0, \uB192\uACE0 \uB0AE\uC74C\uC758 \uC758\uBBF8\uB294 \uD310\uB2E8\uD558\uC9C0 \uC54A\uC544\uC694.</p></div>
        ${IDX.filter((x) => W.score[x.k] != null).map((x) => `<article class="card"><div class="idx-head"><h3>${x.n}</h3><span class="idx-score">${W.score[x.k]}</span></div><dl class="dl">
          <dt>\uBB34\uC5C7\uC744 \uBCF4\uB098\uC694</dt><dd>${x.what}</dd><dt>\uC77C\uC0C1\uC5D0\uC11C\uB294</dt><dd>${x.daily}</dd><dt>\uD574\uC11D\uD560 \uB54C \uC8FC\uC758</dt><dd>${x.care}</dd></dl></article>`).join("")}
        <div class="card"><h3>\uAC15\uC810\uACFC \uC9C0\uC6D0\uC774 \uD544\uC694\uD55C \uBD80\uBD84\uC744 \uD568\uAED8 \uBCF4\uAE30</h3><p class="muted small" style="margin:0">\uC810\uC218\uAC00 \uB2EC\uB77C \uBCF4\uC5EC\uB3C4 \uADF8 \uCC28\uC774\uAC00 \uC758\uBBF8 \uC788\uB294\uC9C0\uB294 \uBCF4\uACE0\uC11C\uC758 \uD574\uC11D \uBD80\uBD84\uACFC \uC804\uBB38\uAC00 \uC124\uBA85\uC73C\uB85C \uD655\uC778\uD574\uC694. \uC544\uC774\uAC00 \uC798\uD558\uB294 \uC7A5\uBA74\uACFC \uC5B4\uB824\uC6CC\uD558\uB294 \uC7A5\uBA74\uC744 \uC77C\uC0C1\uC5D0\uC11C \uD568\uAED8 \uC801\uC5B4 \uBCF4\uC138\uC694. \uADF8 \uAE30\uB85D\uC774 \uC810\uC218\uBCF4\uB2E4 \uC9C0\uC6D0 \uBC29\uBC95\uC744 \uACE0\uB974\uB294 \uB370 \uB354 \uAD6C\uCCB4\uC801\uC778 \uB2E8\uC11C\uAC00 \uB3FC\uC694.</p></div>
        <button class="btn" data-act="wgGo" data-arg="3">\uC9C0\uC6D0\uACC4\uD68D \uB9CC\uB4E4\uAE30</button>`;
        }
      } else if (W.step === 3) {
        W.sl = suggestions();
        const pf = W.pf;
        body = `<h3 class="title">\uC9C0\uC6D0\uACC4\uD68D \uB9CC\uB4E4\uAE30</h3>
      <p class="lead">\uC544\uC774\uB514\uC5B4\uB97C \uACC4\uD68D\uC5D0 \uB2F4\uAC70\uB098 \uC9C1\uC811 \uC801\uC5B4 \uBCF4\uC138\uC694. \uC791\uAC8C \uC2DC\uC791\uD574\uC11C 2\uC8FC \uB4A4\uC5D0 \uD568\uAED8 \uC810\uAC80\uD558\uB294 \uBC29\uC2DD\uC744 \uAD8C\uD574\uC694.</p>
      <div class="card"><h3>\uC9C0\uC6D0 \uC544\uC774\uB514\uC5B4</h3>${W.sl.map((s, i) => {
          const done = W.added[s.w + s.g];
          return `<div class="sugg"><div><span class="chip acc">${s.w}</span><p><b>${esc(s.g)}</b></p><p class="muted small">${esc(s.a)}</p></div><button class="mini" data-act="wgAdd" data-arg="${i}" ${done ? 'disabled aria-pressed="true"' : ""}>${done ? "\uB2F4\uC558\uC5B4\uC694" : "\uB2F4\uAE30"}</button></div>`;
        }).join("")}</div>
      <div class="card form"><h3 style="margin:0">\uC9C1\uC811 \uCD94\uAC00\uD558\uAE30</h3>
        <div class="grid2">
          <div class="field"><label for="pf-where">\uC5B4\uB514\uC5D0\uC11C</label><select class="inp" id="pf-where" data-wg="pf.where">${["\uAC00\uC815", "\uD559\uAD50", "\uC13C\uD130"].map((o) => `<option ${pf.where === o ? "selected" : ""}>${o}</option>`).join("")}</select></div>
          <div class="field"><label for="pf-check">\uC810\uAC80\uC77C</label><input class="inp" type="date" id="pf-check" data-wg="pf.check" value="${esc(pf.check)}"></div>
        </div>
        <div class="field"><label for="pf-goal">\uBAA9\uD45C</label><input class="inp" id="pf-goal" data-wg="pf.goal" value="${esc(pf.goal)}" placeholder="\uC608: \uC219\uC81C \uC2DC\uC791 \uC804 \uD560 \uC77C\uC744 \uC2A4\uC2A4\uB85C \uB9D0\uD574 \uBCF8\uB2E4"></div>
        <div class="field"><label for="pf-act">\uAD6C\uCCB4\uC801\uC778 \uD589\uB3D9</label><textarea class="inp" id="pf-act" data-wg="pf.act" placeholder="\uC608: \uC219\uC81C\uB97C \uC138 \uCE78\uC73C\uB85C \uB098\uB208 \uCCB4\uD06C \uCE74\uB4DC\uB97C \uD568\uAED8 \uB9CC\uB4E0\uB2E4">${esc(pf.act)}</textarea></div>
        <div class="field"><label for="pf-obs">\uAD00\uCC30\uD560 \uBCC0\uD654</label><input class="inp" id="pf-obs" data-wg="pf.obs" value="${esc(pf.obs)}" placeholder="\uC608: \uC2DC\uC791\uAE4C\uC9C0 \uAC78\uB9B0 \uC2DC\uAC04, \uB3C4\uC6C0 \uC694\uCCAD \uD69F\uC218"></div>
        <div class="err">${W.errs.plan || ""}</div>
        <button class="btn" data-act="wgAddPlan">\uACC4\uD68D\uC5D0 \uCD94\uAC00</button></div>
      ${W.plan.length ? `<h3 class="sub">\uB0B4 \uC9C0\uC6D0\uACC4\uD68D (${W.plan.length}\uAC1C)</h3>` + W.plan.map((p, i) => `<div class="plan-item"><div class="row-between"><span class="chip acc">${esc(p.w)}</span><button class="mini" data-act="wgDel" data-arg="${i}">\uBE7C\uAE30</button></div>
        <p><b>\uBAA9\uD45C</b> ${esc(p.g)}</p><p><b>\uD589\uB3D9</b> ${esc(p.a)}</p><p class="muted small"><b>\uAD00\uCC30</b> ${esc(p.o || "\uC544\uC9C1 \uC815\uD558\uC9C0 \uC54A\uC74C")} \xB7 <b>\uC810\uAC80\uC77C</b> ${esc(p.c || "\uC544\uC9C1 \uC815\uD558\uC9C0 \uC54A\uC74C")}</p></div>`).join("") + `<button class="btn" data-act="wgGo" data-arg="4">\uC815\uB9AC\uD574\uC11C \uBCF4\uAE30</button>` : '<div class="card muted center-text">\uC544\uC9C1 \uB2F4\uC740 \uACC4\uD68D\uC774 \uC5C6\uC5B4\uC694. \uC704 \uC544\uC774\uB514\uC5B4\uC5D0\uC11C \uB2F4\uAC70\uB098 \uC9C1\uC811 \uC801\uC5B4 \uBCF4\uC138\uC694.</div>'}`;
      } else {
        body = `<h3 class="title">\uACB0\uACFC \uD655\uC778\uACFC \uACF5\uC720</h3>
      <p class="lead">\uC785\uB825\uD55C \uB0B4\uC6A9\uACFC \uACC4\uD68D\uC744 \uD55C \uC7A5\uC758 \uAE00\uB85C \uC815\uB9AC\uD588\uC5B4\uC694. \uBCF5\uC0AC\uD574\uC11C \uC0C1\uB2F4 \uC790\uB8CC\uB098 \uBA54\uBAA8\uC5D0 \uBD99\uC5EC \uC4F0\uC138\uC694.</p>
      <div class="card"><pre class="summary" id="wgSummary">${esc(summary())}</pre>
        <div class="btn-row" style="margin-top:12px;align-items:center"><button class="btn" data-act="wgCopy">\uAE00 \uBCF5\uC0AC\uD558\uAE30</button><span class="muted small" aria-live="polite">${esc(W.copied)}</span></div></div>
      <div class="card"><h3>\uC0C1\uB2F4\uC5D0 \uAC00\uC838\uAC00\uBA74 \uC88B\uC740 \uC9C8\uBB38</h3><ul class="plain-list">${QUESTIONS.map((q) => `<li>${q}</li>`).join("")}</ul></div>
      <div class="card"><h3>\uBD80\uBAA8\uC640 \uC13C\uD130\uAC00 \uD568\uAED8 \uC4F8 \uB54C</h3><p class="muted small" style="margin:0 0 10px">\uC628\uB77C\uC778 \uACF5\uC720 \uAE30\uB2A5\uC740 \uC544\uC9C1 \uC5C6\uC5B4\uC694. \uB2E4\uC74C \uBC84\uC804\uC5D0\uC11C \uC9C0\uD0AC \uC6D0\uCE59\uC774\uC5D0\uC694.</p>
        <div class="tbl-wrap"><table class="wrap-cells"><thead><tr><th>\uC815\uBCF4</th><th>\uBD80\uBAA8</th><th>\uC13C\uD130 \uB2F4\uB2F9\uC790</th></tr></thead><tbody>
        <tr><td>\uAC80\uC0AC \uC810\uC218\uC640 \uC26C\uC6B4 \uC124\uBA85</td><td>\uC9C1\uC811 \uC785\uB825, \uC5F4\uB78C</td><td>\uBD80\uBAA8\uAC00 \uACF5\uC720\uB97C \uC2B9\uC778\uD55C \uACBD\uC6B0\uC5D0\uB9CC \uC5F4\uB78C</td></tr>
        <tr><td>\uC9C0\uC6D0\uACC4\uD68D</td><td>\uC791\uC131, \uC218\uC815</td><td>\uC2B9\uC778 \uD6C4 \uD568\uAED8 \uC791\uC131</td></tr>
        <tr><td>\uC13C\uD130 \uB0B4\uBD80 \uC0C1\uB2F4 \uBA54\uBAA8</td><td>\uC790\uB3D9 \uACF5\uAC1C\uD558\uC9C0 \uC54A\uC74C</td><td>\uC791\uC131, \uC5F4\uB78C</td></tr>
        <tr><td>\uB3D9\uC758 \uCCA0\uD68C</td><td>\uC5B8\uC81C\uB4E0 \uAC00\uB2A5</td><td>\uCCA0\uD68C \uC989\uC2DC \uC811\uADFC \uC911\uB2E8</td></tr></tbody></table></div></div>
      <button class="btn ghost" data-act="wgReset">\uBAA8\uB450 \uC9C0\uC6B0\uACE0 \uCC98\uC74C\uC73C\uB85C</button>`;
      }
      return `<div class="wg">${steps}${body}
      <p class="muted tiny">\uC124\uBA85\uC740 \uC77C\uBC18\uC801\uC778 \uC548\uB0B4\uB85C \uC791\uC131\uD55C \uCD08\uC548\uC774\uBA70 \uC784\uC0C1\uC2EC\uB9AC\xB7\uD2B9\uC218\uAD50\uC721 \uC804\uBB38\uAC00\uC758 \uAC80\uD1A0\uB97C \uBC1B\uAE30 \uC804\uC774\uC5D0\uC694. \uACF5\uC2DD \uAC80\uC0AC \uBB38\uD56D, \uADDC\uC900\uD45C, \uCC44\uC810 \uBC29\uC2DD, \uB9E4\uB274\uC5BC \uBB38\uAD6C\uB294 \uC0AC\uC6A9\uD558\uC9C0 \uC54A\uC558\uC5B4\uC694.</p></div>`;
    }
    const actions = {
      wgGo(a) {
        if (+a > 0 && !consentOk()) return;
        W.step = +a;
        render2(true);
      },
      wgResult() {
        if (validate()) {
          W.step = 2;
          render2(true);
        } else {
          render2();
          toast2("\uC785\uB825\uC744 \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694");
        }
      },
      wgClear() {
        Object.assign(W, { ver: "", date: "", age: "", alias: "", score: {}, obs: {}, plan: [], errs: {}, added: {} });
        render2();
        toast2("\uC785\uB825\uC744 \uC9C0\uC6E0\uC5B4\uC694");
      },
      wgReset() {
        W = blank(isStaff2());
        render2(true);
        toast2("\uBAA8\uB450 \uC9C0\uC6E0\uC5B4\uC694");
      },
      wgDemo() {
        Object.assign(W, {
          ver: "kwiscv",
          date: "2026-09-10",
          age: "\uCD08\uB4F1 \uACE0\uD559\uB144 (\uB9CC 9~11\uC138)",
          alias: "\uD558\uB298\uC774(\uAC00\uC0C1)",
          score: { fsiq: 78, vci: 84, vsi: 92, fri: 80, wmi: 72, psi: 76 },
          obs: { o1: true, o3: true, o5: true },
          errs: {},
          step: 2
        });
        render2(true);
      },
      wgAdd(a) {
        const s = W.sl[+a];
        if (!s) return;
        W.plan.push({ w: s.w, g: s.g, a: s.a, o: s.o, c: plus14() });
        W.added[s.w + s.g] = true;
        render2();
        toast2("\uACC4\uD68D\uC5D0 \uB2F4\uC558\uC5B4\uC694. \uC810\uAC80\uC77C\uC740 2\uC8FC \uB4A4\uB85C \uC815\uD588\uC5B4\uC694");
      },
      wgDel(a) {
        const p = W.plan.splice(+a, 1)[0];
        if (p) delete W.added[p.w + p.g];
        render2();
      },
      wgAddPlan() {
        const f = W.pf, g = f.goal.trim(), ac = f.act.trim();
        if (!g || !ac) {
          W.errs.plan = "\uBAA9\uD45C\uC640 \uAD6C\uCCB4\uC801\uC778 \uD589\uB3D9\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.";
          render2();
          return;
        }
        W.errs.plan = "";
        W.plan.push({ w: f.where, g, a: ac, o: f.obs.trim(), c: f.check });
        Object.assign(f, { goal: "", act: "", obs: "", check: "" });
        render2();
        toast2("\uACC4\uD68D\uC5D0 \uCD94\uAC00\uD588\uC5B4\uC694");
      },
      async wgCopy() {
        try {
          await navigator.clipboard.writeText(summary());
          W.copied = "\uBCF5\uC0AC\uD588\uC5B4\uC694.";
          render2();
        } catch {
          W.copied = "\uAE00\uC744 \uC120\uD0DD\uD588\uC5B4\uC694. \uAE38\uAC8C \uB204\uB974\uAC70\uB098 Ctrl+C\uB85C \uBCF5\uC0AC\uD574 \uC8FC\uC138\uC694.";
          render2();
          const el = document.getElementById("wgSummary");
          if (el) {
            const r = document.createRange();
            r.selectNodeContents(el);
            const s = getSelection();
            s.removeAllRanges();
            s.addRange(r);
          }
        }
      }
    };
    function bind(t, isChange) {
      const k = t.dataset.wg;
      if (!k) return false;
      const box = t.type === "checkbox";
      if (box !== isChange) return true;
      const [x, y] = k.split("."), val = box ? t.checked : t.value;
      if (x === "score") {
        if (val === "") delete W.score[y];
        else W.score[y] = Number(val);
      } else if (y) W[x][y] = val;
      else W[x] = val;
      if (t.dataset.rerender) render2();
      return true;
    }
    return { view, actions, bind, clear() {
      const had = hasData();
      W = blank(isStaff2());
      return had;
    } };
  }

  // logo-parts.js
  var LOGO_PARTS = [{ "n": "child", "x": 3.4, "y": 46.3, "w": 43.02 }, { "n": "adult", "x": 41.89, "y": 18.15, "w": 58.11 }, { "n": "dot1", "x": 44.91, "y": 0, "w": 8.68 }, { "n": "dot2", "x": 67.55, "y": 7.04, "w": 7.55 }, { "n": "dot3", "x": 27.92, "y": 22.59, "w": 15.85 }, { "n": "dot4", "x": 0, "y": 34.07, "w": 11.32 }];

  // install.js
  var KEY = "hh-install-hide";
  var HIDE_DAYS = 7;
  var deferred = null;
  var standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var hidden = () => {
    try {
      return Date.now() < Number(localStorage.getItem(KEY) || 0);
    } catch {
      return false;
    }
  };
  var hide = (days) => {
    try {
      localStorage.setItem(KEY, String(Date.now() + days * 864e5));
    } catch {
    }
  };
  var bar = document.createElement("aside");
  bar.className = "install-bar";
  bar.setAttribute("aria-label", "\uD648 \uD654\uBA74\uC5D0 \uC571 \uCD94\uAC00");
  bar.hidden = true;
  bar.innerHTML = `<img src="icon.svg" alt="">
  <div class="txt"><b>\uD648 \uD654\uBA74\uC5D0 \uC571 \uCD94\uAC00 <span>\uC571\uCC98\uB7FC \uC811\uC18D</span></b><small>\uD130\uCE58 \uD55C \uBC88\uC73C\uB85C \uC811\uC18D</small></div>
  <button type="button" class="go" data-install>\uC124\uCE58\uD558\uAE30</button>
  <button type="button" class="x" aria-label="\uC548\uB0B4 \uB2EB\uAE30">\xD7</button>`;
  document.body.append(bar);
  var closed = false;
  function update() {
    bar.hidden = closed || standalone() || hidden() || document.body.dataset.space === "kid";
    const nav = document.getElementById("nav");
    bar.style.bottom = `${(nav?.offsetHeight || 0) + 10}px`;
    document.body.classList.toggle("has-install", !bar.hidden);
  }
  function help() {
    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const steps = /KAKAOTALK/i.test(ua) ? ["\uCE74\uCE74\uC624\uD1A1 \uC548\uC5D0\uC11C\uB294 \uC124\uCE58\uD560 \uC218 \uC5C6\uC5B4\uC694.", "\uD654\uBA74\uC758 \uBA54\uB274(\u22EE \uB610\uB294 \uACF5\uC720)\uC5D0\uC11C \u300C\uB2E4\uB978 \uBE0C\uB77C\uC6B0\uC800\uB85C \uC5F4\uAE30\u300D\uB97C \uB20C\uB7EC\uC694.", "\uC5F4\uB9B0 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C \u300C\uC124\uCE58\uD558\uAE30\u300D\uB97C \uB2E4\uC2DC \uB20C\uB7EC\uC694."] : ios ? ["Safari\uB85C \uC774 \uD654\uBA74\uC744 \uC5F4\uC5B4\uC694.", "\uACF5\uC720 \uBC84\uD2BC(\uB124\uBAA8\uC5D0\uC11C \uC704\uB85C \uD5A5\uD55C \uD654\uC0B4\uD45C)\uC744 \uB20C\uB7EC\uC694.", "\u300C\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\u300D\uB97C \uB204\uB974\uACE0 \u300C\uCD94\uAC00\u300D\uB97C \uB20C\uB7EC\uC694."] : /android/i.test(ua) ? ["Chrome\uC73C\uB85C \uC774 \uD654\uBA74\uC744 \uC5F4\uC5B4\uC694.", "\uC624\uB978\uCABD \uC704 \u22EE \uBA54\uB274\uB97C \uB20C\uB7EC\uC694.", "\u300C\uC571 \uC124\uCE58\u300D \uB610\uB294 \u300C\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\u300D\uB97C \uB20C\uB7EC\uC694."] : ["Chrome\uC774\uB098 Edge\uB85C \uC774 \uD654\uBA74\uC744 \uC5F4\uC5B4\uC694.", "\uC8FC\uC18C\uCC3D \uC624\uB978\uCABD\uC758 \uC124\uCE58 \uC544\uC774\uCF58\uC744 \uB20C\uB7EC\uC694.", "\uC544\uC774\uCF58\uC774 \uC5C6\uC73C\uBA74 \uBA54\uB274(\u22EE \uB610\uB294 \u2026)\uC5D0\uC11C \u300C\uC571 \uC124\uCE58\u300D\uB97C \uCC3E\uC544\uC694."];
    document.querySelector(".install-help")?.remove();
    const d = document.createElement("dialog");
    d.className = "install-help";
    d.innerHTML = `<h3>\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\uD558\uB294 \uBC29\uBC95</h3><ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
    ${window.__demoGo ? "<p>\uCCB4\uD5D8\uD310\uC5D0\uC11C\uB294 \uC124\uCE58\uB418\uC9C0 \uC54A\uC544\uC694. \uC13C\uD130 \uC571\uC5D0\uC11C \uD574 \uC8FC\uC138\uC694.</p>" : ""}<button type="button" class="btn">\uC54C\uACA0\uC5B4\uC694</button>`;
    d.querySelector("button").addEventListener("click", () => d.remove());
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
  }
  async function install() {
    if (!deferred) return help();
    const e = deferred;
    deferred = null;
    e.prompt();
    const { outcome } = await e.userChoice;
    if (outcome === "accepted") {
      closed = true;
      update();
    }
  }
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    update();
  });
  addEventListener("appinstalled", () => {
    closed = true;
    hide(365);
    update();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-install]")) {
      e.preventDefault();
      install();
    }
  });
  bar.querySelector(".x").addEventListener("click", () => {
    closed = true;
    hide(HIDE_DAYS);
    update();
  });
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ["data-space"] });
  addEventListener("hashchange", () => {
    document.querySelector(".install-help")?.remove();
    setTimeout(update, 400);
  });
  addEventListener("resize", update);
  setTimeout(update, 600);

  // content.js
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 5v16"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z"/>',
    speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    calendar: '<path d="M4 6h16v14H4z"/><path d="M4 10h16"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    cards: '<path d="M5 4h11v16H5z"/><path d="M16 7l3 1-3 12"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M2 20h20"/>',
    users: '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5a3 3 0 0 1 0 6"/><path d="M18 14a5 5 0 0 1 3 6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5q3.5 3 7 0"/><path d="M9 9.5h.01"/><path d="M15 9.5h.01"/>',
    clip: '<path d="M8 4h8v3H8z"/><path d="M6 5H5v16h14V5h-1"/><path d="M8 12l2 2 4-4"/>',
    talk: '<path d="M5 18l-1 3 4-2"/><path d="M4 12a8 7 0 1 1 4 6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8"/><path d="M16 7l2 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    tablet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>'
  };
  var ic = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
  var QUESTIONS2 = [
    {
      q: "\uC0AC\uACFC 1\uAC1C\uB294 500\uC6D0\uC774\uC5D0\uC694. \uC0AC\uACFC 2\uAC1C\uB294 \uBAA8\uB450 \uC5BC\uB9C8\uC608\uC694?",
      opts: ["500\uC6D0", "1000\uC6D0", "1500\uC6D0"],
      ans: 1,
      hint: "\uB3D9\uC804\uC744 \uD558\uB098\uC529 \uC138\uC5B4 \uBD10\uC694. 500\uC6D0, \uADF8\uB9AC\uACE0 500\uC6D0 \uB354!",
      praise: "\uB9DE\uC544\uC694! 500\uC6D0\uACFC 500\uC6D0\uC744 \uB354\uD558\uBA74 1000\uC6D0\uC774\uC5D0\uC694.",
      vis: "money"
    },
    {
      q: "\uC2DC\uACC4\uAC00 \uBA87 \uC2DC\uB97C \uAC00\uB9AC\uD0A4\uACE0 \uC788\uB098\uC694?",
      opts: ["3\uC2DC", "6\uC2DC", "9\uC2DC"],
      ans: 0,
      hint: "\uC9E7\uC740 \uBC14\uB298\uC774 \uAC00\uB9AC\uD0A4\uB294 \uC22B\uC790\uB97C \uCC3E\uC544\uBD10\uC694.",
      praise: "\uB9DE\uC544\uC694! \uC9E7\uC740 \uBC14\uB298\uC774 3\uC5D0 \uC788\uC5B4\uC11C 3\uC2DC\uC608\uC694.",
      vis: "clock"
    },
    {
      q: "\uCE5C\uAD6C\uAC00 \uB118\uC5B4\uC838\uC11C \uC6B8\uACE0 \uC788\uC5B4\uC694. \uCE5C\uAD6C \uB9C8\uC74C\uC740 \uC5B4\uB5A8\uAE4C\uC694?",
      opts: ["\uC2AC\uD37C\uC694", "\uC2E0\uB098\uC694", "\uC878\uB824\uC694"],
      ans: 0,
      hint: "\uCE5C\uAD6C \uC5BC\uAD74\uC744 \uB2E4\uC2DC \uBD10\uC694. \uB208\uBB3C\uC774 \uB098\uACE0 \uC788\uC5B4\uC694.",
      praise: '\uB9DE\uC544\uC694! \uCE5C\uAD6C\uB294 \uC2AC\uD37C\uC694. "\uAD1C\uCC2E\uC544?" \uD558\uACE0 \uBB3C\uC5B4\uBCFC \uC218 \uC788\uC5B4\uC694.',
      vis: "sad"
    },
    {
      q: "\uCE5C\uAD6C\uAC00 \uC120\uBB3C\uC744 \uBC1B\uACE0 \uC6C3\uACE0 \uC788\uC5B4\uC694. \uCE5C\uAD6C \uB9C8\uC74C\uC740 \uC5B4\uB5A8\uAE4C\uC694?",
      opts: ["\uD654\uB098\uC694", "\uAE30\uBED0\uC694", "\uBB34\uC11C\uC6CC\uC694"],
      ans: 1,
      hint: "\uCE5C\uAD6C \uC785 \uBAA8\uC591\uC744 \uBD10\uC694. \uD65C\uC9DD \uC6C3\uACE0 \uC788\uC5B4\uC694.",
      praise: '\uB9DE\uC544\uC694! \uCE5C\uAD6C\uB294 \uAE30\uBED0\uC694. "\uCD95\uD558\uD574!" \uD558\uACE0 \uB9D0\uD574 \uC904 \uC218 \uC788\uC5B4\uC694.',
      vis: "happy"
    },
    {
      q: "\uC544\uCE68\uC5D0 \uC77C\uC5B4\uB098\uC11C \uAC00\uC7A5 \uBA3C\uC800 \uD558\uB294 \uC77C\uC740 \uBB34\uC5C7\uC77C\uAE4C\uC694?",
      opts: ["\uC800\uB141 \uBA39\uAE30", "\uC138\uC218\uD558\uAE30", "\uC7A0\uC790\uAE30"],
      ans: 1,
      hint: "\uD574\uAC00 \uB9C9 \uB5B4\uC5B4\uC694. \uC7A0\uC5D0\uC11C \uAE68\uBA74 \uC5BC\uAD74\uC744 \uC53B\uC5B4\uC694.",
      praise: "\uB9DE\uC544\uC694! \uC544\uCE68\uC5D0\uB294 \uC138\uC218\uBD80\uD130 \uD574\uC694.",
      vis: "sun"
    }
  ];
  function todaysQuestions(day) {
    const n = [...day].reduce((s, c) => s + c.charCodeAt(0), 0);
    const order = QUESTIONS2.map((_, i) => i).sort((a, b) => (a * 7 + n) % 11 - (b * 7 + n) % 11);
    return order.slice(0, 3).map((i) => QUESTIONS2[i]);
  }
  var coin = '<svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="var(--kid)" stroke="var(--kid-ink)" stroke-width="2"/><text x="30" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="var(--kid-ink)">500</text></svg>';
  var apple = '<svg viewBox="0 0 60 64" width="60" height="64" aria-hidden="true"><path d="M30 18c-10-6-24 0-22 18 2 16 12 24 22 20 10 4 20-4 22-20 2-18-12-24-22-18z" fill="var(--high)"/><path d="M30 18c0-6 2-10 6-12" stroke="var(--kid-ink)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M33 10c6-4 12-2 14 2-6 2-10 2-14-2z" fill="var(--ok)"/></svg>';
  function visual(kind, glow) {
    const g = glow ? " glow" : "";
    if (kind === "money") return `<div class="visual${g}" aria-label="\uC0AC\uACFC \uB450 \uAC1C, \uAC01\uAC01 500\uC6D0 \uB3D9\uC804">${[0, 1].map(() => `<div class="stack">${apple}${coin}</div>`).join("")}</div>`;
    if (kind === "clock") return `<div class="visual${g}"><svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label="3\uC2DC\uB97C \uAC00\uB9AC\uD0A4\uB294 \uC2DC\uACC4"><circle cx="80" cy="80" r="72" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>
    <text x="80" y="30" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)">12</text><text x="138" y="87" text-anchor="middle" font-size="20" font-weight="700" fill="${glow ? "var(--high)" : "var(--ink)"}">3</text>
    <text x="80" y="144" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)">6</text><text x="22" y="87" text-anchor="middle" font-size="20" font-weight="700" fill="var(--ink)">9</text>
    <line x1="80" y1="80" x2="80" y2="30" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/>
    <line x1="80" y1="80" x2="118" y2="80" stroke="${glow ? "var(--high)" : "var(--ink)"}" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="80" r="6" fill="var(--ink)"/></svg></div>`;
    if (kind === "sun") return `<div class="visual${g}"><svg viewBox="0 0 120 120" width="140" height="140" role="img" aria-label="\uB5A0\uC624\uB974\uB294 \uD574"><circle cx="60" cy="70" r="26" fill="var(--kid)"/><path d="M60 22v12M24 70h12M84 70h12M34 44l8 8M86 44l-8 8" stroke="var(--kid)" stroke-width="6" stroke-linecap="round"/><path d="M10 96h100" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></svg></div>`;
    const happy = kind === "happy";
    return `<div class="visual${g}"><svg viewBox="0 0 120 120" width="140" height="140" role="img" aria-label="${happy ? "\uD65C\uC9DD \uC6C3\uB294 \uCE5C\uAD6C \uC5BC\uAD74" : "\uB208\uBB3C\uC744 \uD758\uB9AC\uB294 \uCE5C\uAD6C \uC5BC\uAD74"}"><circle cx="60" cy="60" r="52" fill="var(--kid-soft)" stroke="var(--kid-ink)" stroke-width="3"/>
    <path d="${happy ? "M38 50q6-8 12 0M70 50q6-8 12 0" : "M38 50q6-6 12 0M70 50q6-6 12 0"}" stroke="var(--kid-ink)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="${happy ? "M40 72q20 22 40 0" : "M42 86q18-16 36 0"}" stroke="var(--kid-ink)" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${happy ? "" : '<path d="M44 58q-5 10 0 14q5-4 0-14z" fill="var(--center)"/>'}</svg></div>`;
  }
  var SHAPES = {
    circle: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="var(--high)"/></svg>',
    tri: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l17 30H3z" fill="var(--parent)"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z" fill="var(--center)"/></svg>'
  };
  var SHAPE_NAME = { circle: "\uB3D9\uADF8\uB77C\uBBF8", tri: "\uC138\uBAA8", star: "\uBCC4" };
  var TIPS = [
    { k: "\uC18C\uD1B5\uBC95", t: "\uC9C0\uC2DC\uB294 \uD55C \uBC88\uC5D0 \uD558\uB098\uC529", p: "\uC5EC\uB7EC \uB2E8\uACC4\uB97C \uD55C\uAEBC\uBC88\uC5D0 \uB4E4\uC73C\uBA74 \uC55E\uC758 \uB9D0\uC744 \uB193\uCE58\uAE30 \uC26C\uC6CC\uC694.", ex: '"\uAC00\uBC29 \uB193\uACE0 \uC190 \uC53B\uACE0 \uC640" \uB300\uC2E0 "\uAC00\uBC29\uC744 \uB193\uC790" \u2192 \uB2E4 \uD558\uBA74 "\uC774\uC81C \uC190 \uC53B\uC790"' },
    { k: "\uCE6D\uCC2C\uBC95", t: "\uACB0\uACFC\uBCF4\uB2E4 \uACFC\uC815\uC744 \uCE6D\uCC2C\uD574\uC694", p: "\uBB34\uC5C7\uC744 \uC798\uD588\uB294\uC9C0 \uAD6C\uCCB4\uC801\uC73C\uB85C \uB9D0\uD574 \uC8FC\uBA74 \uB2E4\uC74C\uC5D0\uB3C4 \uADF8 \uD589\uB3D9\uC744 \uB5A0\uC62C\uB824\uC694.", ex: '"\uC798\uD588\uC5B4" \uB300\uC2E0 "\uB05D\uAE4C\uC9C0 \uB3D9\uC804\uC744 \uD558\uB098\uC529 \uC14C\uAD6C\uB098"' },
    { k: "\uC0DD\uD65C \uC9C0\uC6D0", t: "\uADF8\uB9BC \uC21C\uC11C\uD45C\uB97C \uD568\uAED8 \uC368\uC694", p: "\uB9D0\uB85C \uD55C \uC57D\uC18D\uC740 \uAE08\uBC29 \uC0AC\uB77C\uC9C0\uC9C0\uB9CC, \uADF8\uB9BC\uC740 \uB208\uC55E\uC5D0 \uB0A8\uC544\uC694.", ex: "\uC544\uCE68 \uC900\uBE44: \uC138\uC218 \u2192 \uC637 \uC785\uAE30 \u2192 \uBC25 \u2192 \uAC00\uBC29, \uADF8\uB9BC 4\uC7A5\uC744 \uB0C9\uC7A5\uACE0\uC5D0 \uBD99\uC5EC\uC694" },
    { k: "\uD559\uAD50 \uC0DD\uD65C", t: "\uC120\uC0DD\uB2D8\uAED8 \uC544\uC774 \uC18C\uAC1C\uC11C\uB97C \uAC74\uB124\uC694", p: "\uC0C8 \uD559\uAE30\uB9C8\uB2E4 \uCC98\uC74C\uBD80\uD130 \uC124\uBA85\uD558\uC9C0 \uC54A\uB3C4\uB85D, \uC544\uC774\uC758 \uAC15\uC810\uACFC \uB3C4\uC6C0\uC774 \uB418\uB294 \uBC29\uBC95\uC744 \uD55C \uC7A5\uC5D0 \uC815\uB9AC\uD574 \uB450\uBA74 \uC88B\uC544\uC694.", ex: '"\uC124\uBA85\uC740 \uC9E7\uAC8C \uB098\uB220 \uC8FC\uC2DC\uBA74 \uC798 \uB530\uB77C\uC694. \uADF8\uB9BC \uC790\uB8CC\uB97C \uC88B\uC544\uD574\uC694."' },
    { k: "\uBD80\uBAA8 \uB3CC\uBD04", t: "\uBD80\uBAA8\uB2D8 \uB9C8\uC74C\uB3C4 \uB3CC\uBD10\uC57C \uD574\uC694", p: "\uAC19\uC740 \uB9D0\uC744 \uC5EC\uB7EC \uBC88 \uD558\uB2E4 \uC9C0\uCE58\uB294 \uAC74 \uC790\uC5F0\uC2A4\uB7EC\uC6CC\uC694. \uC7A0\uAE50 \uBA48\uCD94\uB294 \uAC83\uB3C4 \uC591\uC721\uC774\uC5D0\uC694.", ex: '\uBAA9\uC18C\uB9AC\uAC00 \uCEE4\uC9C8 \uAC83 \uAC19\uC73C\uBA74 "\uC5C4\uB9C8 \uBB3C \uD55C \uC794 \uB9C8\uC2DC\uACE0 \uC62C\uAC8C"\uB77C\uACE0 \uB9D0\uD558\uACE0 \uC790\uB9AC\uB97C \uB5A0\uC694' }
  ];
  var CHECK = [
    { d: "\uD559\uC2B5", items: ["\uBC30\uC6B4 \uB0B4\uC6A9\uC744 \uB2E4\uC74C \uB0A0 \uC798 \uAE30\uC5B5\uD558\uC9C0 \uBABB\uD574\uC694", "\uB3C8 \uACC4\uC0B0\uC774\uB098 \uC2DC\uACC4 \uBCF4\uAE30\uB97C \uC5B4\uB824\uC6CC\uD574\uC694"] },
    { d: "\uC774\uD574\xB7\uC5B8\uC5B4", items: ["\uC5EC\uB7EC \uB2E8\uACC4 \uC9C0\uC2DC\uB97C \uD55C \uBC88\uC5D0 \uB530\uB974\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694", "\uB18D\uB2F4\uC774\uB098 \uBE44\uC720\uB97C \uAE00\uC790 \uADF8\uB300\uB85C \uBC1B\uC544\uB4E4\uC5EC\uC694"] },
    { d: "\uC8FC\uC758\xB7\uC18D\uB3C4", items: ["\uACFC\uC81C\uB97C \uB05D\uB0B4\uB294 \uB370 \uB610\uB798\uBCF4\uB2E4 \uC624\uB798 \uAC78\uB824\uC694", "\uC124\uBA85 \uC911\uAC04\uC5D0 \uD750\uB984\uC744 \uC790\uC8FC \uB193\uCCD0\uC694"] },
    { d: "\uC77C\uC0C1\uC0DD\uD65C", items: ["\uC900\uBE44\uBB3C \uCC59\uAE30\uAE30\uB97C \uD63C\uC790 \uD558\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694", "\uC0C8\uB85C\uC6B4 \uC7A5\uC18C\uC5D0\uC11C \uB9CE\uC774 \uB2F9\uD669\uD574\uC694"] },
    { d: "\uAD00\uACC4\xB7\uB9C8\uC74C", items: ["\uCE5C\uAD6C \uC0AC\uC774 \uBD84\uC704\uAE30\uB97C \uD30C\uC545\uD558\uAE30 \uC5B4\uB824\uC6CC\uD574\uC694", "\uBD80\uD0C1\uC744 \uAC70\uC808\uD558\uC9C0 \uBABB\uD574\uC694"] }
  ];
  var MOODS = [
    { k: "sun", l: "\uB9D1\uC74C", m: "\uC88B\uC740 \uD558\uB8E8\uB124\uC694. \uC774 \uAE30\uBD84\uC744 \uD55C \uC904 \uC801\uC5B4 \uB450\uBA74 \uD798\uB4E0 \uB0A0 \uAEBC\uB0B4 \uBCFC \uC218 \uC788\uC5B4\uC694." },
    { k: "part", l: "\uAD6C\uB984 \uC870\uAE08", m: "\uAD1C\uCC2E\uC740 \uD558\uB8E8\uC608\uC694. \uC624\uB298 \uB098\uB97C \uC704\uD55C 5\uBD84\uC744 \uCC59\uACA8 \uBCF4\uC138\uC694." },
    { k: "cloud", l: "\uD750\uB9BC", m: "\uC870\uAE08 \uC9C0\uCE5C \uB0A0\uC774\uB124\uC694. \uC544\uB798 \uC228 \uACE0\uB974\uAE30\uB97C \uD568\uAED8 \uD574 \uBCFC\uAE4C\uC694?" },
    { k: "rain", l: "\uBE44", m: "\uB9CE\uC774 \uD798\uB4DC\uC168\uACA0\uC5B4\uC694. \uC624\uB298\uC740 \uB2E4 \uD574\uB0B4\uC9C0 \uC54A\uC544\uB3C4 \uAD1C\uCC2E\uC544\uC694." },
    { k: "storm", l: "\uCC9C\uB465", m: "\uB9C8\uC74C\uC774 \uB9CE\uC774 \uBB34\uAC70\uC6B4 \uB0A0\uC774\uC5D0\uC694. \uD63C\uC790 \uACAC\uB514\uC9C0 \uC54A\uC544\uB3C4 \uB3FC\uC694. \uC13C\uD130 \uC120\uC0DD\uB2D8\uACFC \uC774\uC57C\uAE30\uD574 \uBCF4\uC138\uC694." }
  ];
  function weatherSvg(k) {
    const sun = '<circle cx="20" cy="18" r="8" fill="var(--kid)"/>';
    const cloud = (x, y, f) => `<path d="M${x} ${y}h18a6 6 0 0 0 0-12 8 8 0 0 0-15-2 6 6 0 0 0-3 14z" fill="${f}"/>`;
    return {
      sun: `<svg viewBox="0 0 40 40" aria-hidden="true">${sun}<path d="M20 4v3M20 29v3M6 18h3M31 18h3M10 8l2 2M28 8l-2 2" stroke="var(--kid)" stroke-width="2.5" stroke-linecap="round"/></svg>`,
      part: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="14" r="7" fill="var(--kid)"/>${cloud(12, 32, "var(--line)")}</svg>`,
      cloud: `<svg viewBox="0 0 40 40" aria-hidden="true">${cloud(9, 28, "var(--muted)")}</svg>`,
      rain: `<svg viewBox="0 0 40 40" aria-hidden="true">${cloud(9, 24, "var(--muted)")}<path d="M14 29l-2 5M21 29l-2 5M28 29l-2 5" stroke="var(--center)" stroke-width="2.5" stroke-linecap="round"/></svg>`,
      storm: `<svg viewBox="0 0 40 40" aria-hidden="true">${cloud(9, 22, "var(--muted)")}<path d="M21 24l-5 8h6l-4 7" stroke="var(--kid)" stroke-width="2.5" fill="none" stroke-linejoin="round"/></svg>`
    }[k];
  }
  var PRIVACY = [
    ["\uC548\uB0B4", "\uC774 \uBC29\uCE68\uC740 \uCD08\uC548\uC774\uC5D0\uC694. \uC13C\uD130\uAC00 \uC804\uBB38\uAC00 \uAC80\uD1A0\uB97C \uBC1B\uACE0 [\uB300\uAD04\uD638] \uBD80\uBD84\uC744 \uCC44\uC6B4 \uB4A4 \uC0AC\uC6A9\uD574 \uC8FC\uC138\uC694."],
    ["\uBC1B\uB294 \uC815\uBCF4", "\uBCF4\uD638\uC790: \uC774\uB984, \uC544\uC774\uB514, \uC774\uC57C\uAE30\uBC29 \uB2C9\uB124\uC784, \uBE44\uBC00\uBC88\uD638(\uC554\uD638\uD654\uD574\uC11C \uC800\uC7A5), \uAC00\uC785 \uB3D9\uC758 \uC2DC\uAC01.\n\uC544\uC774: \uC13C\uD130\uC5D0\uC11C \uBD80\uB974\uB294 \uC774\uB984, \uCE90\uB9AD\uD130, \uD559\uB144.\n\uC774\uC6A9 \uAE30\uB85D: \uCD9C\uACB0(\uB0A0\uC9DC, \uC0C1\uD0DC, \uC0AC\uC720, \uB3C4\uCC29 \uC2DC\uAC01), \uC218\uAC15\uC2E0\uCCAD\uACFC \uB9CC\uC871\uB3C4, \uC0C1\uB2F4 \uC2E0\uCCAD, \uC774\uC57C\uAE30\uBC29 \uAE00\xB7\uB313\uAE00\xB7\uACF5\uAC10\xB7\uC2E0\uACE0, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4."],
    ["\uBC1B\uC9C0 \uC54A\uB294 \uC815\uBCF4", "\uC0DD\uB144\uC6D4\uC77C, \uC8FC\uBBFC\uB4F1\uB85D\uBC88\uD638, \uD559\uAD50 \uC774\uB984, \uC9C4\uB2E8\uBA85, \uAC80\uC0AC \uC810\uC218\uC640 \uACC4\uD68D\uC740 \uBC1B\uC9C0 \uC54A\uC544\uC694. \u300C\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774\u300D, \u300C\uB9C8\uC74C \uB3CC\uBD04\u300D, \u300C\uC131\uC7A5 \uAD00\uCC30 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8\u300D\uC5D0 \uC785\uB825\uD55C \uB0B4\uC6A9\uC740 \uC11C\uBC84\uB85C \uBCF4\uB0B4\uAC70\uB098 \uC800\uC7A5\uD558\uC9C0 \uC54A\uACE0, \uB85C\uADF8\uC544\uC6C3\uD558\uAC70\uB098 \uC0C8\uB85C \uACE0\uCE58\uBA74 \uC9C0\uC6CC\uC838\uC694."],
    ["\uC4F0\uB294 \uBAA9\uC801", "\uC13C\uD130 \uCD9C\uACB0 \uAD00\uB9AC, \uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD\xB7\uC548\uB0B4, \uBCF4\uD638\uC790\uC5D0\uAC8C \uC544\uC774 \uC18C\uC2DD \uC804\uB2EC, \uC13C\uD130 \uC6B4\uC601 \uBCF4\uACE0\uC11C \uC791\uC131(\uAC1C\uC778\uC744 \uC54C\uC544\uBCFC \uC218 \uC5C6\uB294 \uD1B5\uACC4\uB9CC \uC0AC\uC6A9), \uC0C1\uB2F4 \uC5F0\uB77D, \uC774\uC57C\uAE30\uBC29 \uC6B4\uC601."],
    ["\uBCF4\uB294 \uC0AC\uB78C", "\uC13C\uD130 \uC120\uC0DD\uB2D8\uACFC \uAD00\uB9AC\uC790\uB9CC \uC544\uC774 \uBA85\uB2E8\uACFC \uCD9C\uACB0\uC744 \uBD10\uC694. \uBCF4\uD638\uC790\uB294 \uC5F0\uACB0\uB41C \uC790\uAE30 \uC544\uC774\uC758 \uC815\uBCF4\uB9CC \uBD10\uC694. \uC774\uC57C\uAE30\uBC29 \uAE00\uC740 \uC13C\uD130 \uAC00\uC815\uACFC \uC120\uC0DD\uB2D8\uC5D0\uAC8C \uB2C9\uB124\uC784\uC73C\uB85C \uBCF4\uC5EC\uC694."],
    ["\uBCF4\uAD00 \uC7A5\uC18C\uC640 \uAE30\uAC04", "\uBCF4\uAD00 \uC7A5\uC18C: [\uC13C\uD130 PC \uB610\uB294 \uD074\uB77C\uC6B0\uB4DC \uC11C\uBE44\uC2A4 \uC774\uB984\uACFC \uC11C\uBC84 \uC704\uCE58(\uAD6D\uC678 \uC774\uC804 \uC5EC\uBD80 \uD3EC\uD568)].\n\uBCF4\uAD00 \uAE30\uAC04: \uC774\uC6A9\uC744 \uB9C8\uCE5C \uB4A4 [\uC13C\uD130\uAC00 \uC815\uD55C \uAE30\uAC04]\uAE4C\uC9C0. \uBCF4\uD638\uC790\uAC00 \uC694\uCCAD\uD558\uBA74 \uC9C0\uCCB4 \uC5C6\uC774 \uC0AD\uC81C\uD574\uC694."],
    ["\uC544\uC774 \uC815\uBCF4\uC640 \uBCF4\uD638\uC790 \uB3D9\uC758", "\uB9CC 14\uC138 \uBBF8\uB9CC \uC544\uB3D9\uC758 \uC815\uBCF4\uB294 \uBCF4\uD638\uC790(\uBC95\uC815\uB300\uB9AC\uC778)\uC758 \uB3D9\uC758\uB97C \uBC1B\uC544 \uB2E4\uB904\uC694. \uBCF4\uD638\uC790\uAC00 \uC571\uC5D0 \uAC00\uC785\uD558\uBA74\uC11C \uC774 \uBC29\uCE68\uC5D0 \uB3D9\uC758\uD558\uBA74 \uC544\uC774 \uC815\uBCF4\uB97C \uB2E4\uB8E8\uB294 \uB370 \uB3D9\uC758\uD55C \uAC83\uC73C\uB85C \uBD10\uC694."],
    ["\uBCF4\uD638\uC790\uC758 \uAD8C\uB9AC", "\uC815\uBCF4\uB97C \uBCF4\uAC70\uB098 \uACE0\uCE58\uAC70\uB098 \uC9C0\uC6B0\uB3C4\uB85D, \uB3D9\uC758\uB97C \uAC70\uB450\uB3C4\uB85D \uC5B8\uC81C\uB4E0 \uC13C\uD130\uC5D0 \uC694\uCCAD\uD560 \uC218 \uC788\uC5B4\uC694. \uC5F0\uB77D\uCC98: [\uC13C\uD130 \uC774\uB984, \uB2F4\uB2F9\uC790, \uC804\uD654, \uC774\uBA54\uC77C]."],
    ["\uB2E4\uB978 \uACF3\uC5D0 \uC8FC\uB294 \uACBD\uC6B0", "\uBC95\uC5D0\uC11C \uC815\uD55C \uACBD\uC6B0\uAC00 \uC544\uB2C8\uBA74 \uBCF4\uD638\uC790 \uB3D9\uC758 \uC5C6\uC774 \uB2E4\uB978 \uAE30\uAD00\uC774\uB098 \uC0AC\uB78C\uC5D0\uAC8C \uC8FC\uC9C0 \uC54A\uC544\uC694."],
    ["\uC548\uC804\uD558\uAC8C \uC9C0\uD0A4\uB294 \uBC29\uBC95", "\uBE44\uBC00\uBC88\uD638\uB294 \uC554\uD638\uD654\uD574\uC11C \uC800\uC7A5\uD558\uACE0, \uB85C\uADF8\uC778\uC744 \uC5EC\uB7EC \uBC88 \uD2C0\uB9AC\uBA74 \uC7A0\uC2DC \uB9C9\uC544\uC694. \uC544\uC774 \uC815\uBCF4\uB294 \uC120\uC0DD\uB2D8 \uACC4\uC815\uC73C\uB85C\uB9CC \uBCFC \uC218 \uC788\uC5B4\uC694."]
  ];
  var TERMS = [
    ["\uC548\uB0B4", "\uC774 \uC57D\uAD00\uC740 \uCD08\uC548\uC774\uC5D0\uC694. \uC13C\uD130\uAC00 \uC804\uBB38\uAC00 \uAC80\uD1A0\uB97C \uBC1B\uACE0 [\uB300\uAD04\uD638] \uBD80\uBD84\uC744 \uCC44\uC6B4 \uB4A4 \uC0AC\uC6A9\uD574 \uC8FC\uC138\uC694."],
    ["\uC774 \uC571\uC740", "\uD568\uAED8\uD558\uB791 \uC0AC\uD68C\uC801\uD611\uB3D9\uC870\uD569(\uC774\uD558 \uC13C\uD130)\uC774 \uC13C\uD130\uB97C \uC774\uC6A9\uD558\uB294 \uC544\uC774\uC640 \uBCF4\uD638\uC790\uB97C \uC704\uD574 \uC6B4\uC601\uD558\uB294 \uC571\uC774\uC5D0\uC694."],
    ["\uAC00\uC785", "\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC\uB85C \uBCF4\uD638\uC790\uB9CC \uAC00\uC785\uD560 \uC218 \uC788\uC5B4\uC694. \uC544\uC774\uB294 \uBCF4\uD638\uC790\uC758 \uACC4\uC815\uC774\uB098 \uC13C\uD130 \uD0DC\uBE14\uB9BF\uC73C\uB85C \uC368\uC694."],
    ["\uC774\uC57C\uAE30\uBC29 \uC9C0\uCF1C \uC8FC\uC138\uC694", "\uC11C\uB85C\uB97C \uC874\uC911\uD574 \uC8FC\uC138\uC694. \uC544\uC774\uB97C \uC54C\uC544\uBCFC \uC218 \uC788\uB294 \uC815\uBCF4(\uC774\uB984, \uD559\uAD50, \uC0AC\uC9C4), \uB2E4\uB978 \uC0AC\uB78C\uC758 \uAC1C\uC778\uC815\uBCF4, \uBE44\uBC29\uACFC \uAD11\uACE0\uB294 \uC62C\uB9AC\uC9C0 \uB9C8\uC138\uC694. \uC2E0\uACE0\uB41C \uAE00\uC740 \uC120\uC0DD\uB2D8\uC774 \uC228\uAE38 \uC218 \uC788\uC5B4\uC694."],
    ["\uC544\uC774 \uD654\uBA74", "\uC544\uC774 \uD654\uBA74\uC740 \uBCF4\uD638\uC790\uB098 \uC120\uC0DD\uB2D8\uC774 \uD568\uAED8 \uBCFC \uC218 \uC788\uC5B4\uC694. \uC544\uC774\uB4E4\uB07C\uB9AC \uB300\uD654\uD558\uB294 \uAE30\uB2A5\uC740 \uC5C6\uC5B4\uC694."],
    ["\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774\xB7\uCCB4\uD06C\uB9AC\uC2A4\uD2B8", "\uC77C\uBC18\uC801\uC778 \uC548\uB0B4\uC774\uACE0 \uC9C4\uB2E8\uC774\uB098 \uAC80\uC0AC\uB97C \uB300\uC2E0\uD558\uC9C0 \uC54A\uC544\uC694. \uC544\uC774\uC758 \uC0C1\uD0DC\uC5D0 \uB300\uD55C \uD310\uB2E8\uC740 \uC804\uBB38\uAC00\uC640 \uC0C1\uC758\uD574 \uC8FC\uC138\uC694."],
    ["\uC11C\uBE44\uC2A4 \uBCC0\uACBD\uACFC \uC911\uB2E8", "\uC13C\uD130\uB294 \uC571\uC758 \uAE30\uB2A5\uC744 \uBC14\uAFB8\uAC70\uB098 \uC26C\uAC8C \uD560 \uC218 \uC788\uC5B4\uC694. \uC774\uB7F4 \uB54C\uB294 \uBBF8\uB9AC \uACF5\uC9C0\uD574\uC694."],
    ["\uBB38\uC758", "[\uC13C\uD130 \uC774\uB984, \uB2F4\uB2F9\uC790, \uC804\uD654, \uC774\uBA54\uC77C]"]
  ];
  var INSTALL = {
    iphone: ["\uC0AC\uD30C\uB9AC(Safari)\uB85C \uC571 \uC8FC\uC18C\uB97C \uC5F4\uC5B4\uC694.", "\uC544\uB798\uC758 \uACF5\uC720 \uBC84\uD2BC(\uB124\uBAA8\uC5D0\uC11C \uD654\uC0B4\uD45C\uAC00 \uB098\uC624\uB294 \uADF8\uB9BC)\uC744 \uB20C\uB7EC\uC694.", "\u300C\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\u300D\uB97C \uB204\uB974\uACE0 \u300C\uCD94\uAC00\u300D\uB97C \uB20C\uB7EC\uC694."],
    android: ["\uD06C\uB86C(Chrome)\uC73C\uB85C \uC571 \uC8FC\uC18C\uB97C \uC5F4\uC5B4\uC694.", "\uC624\uB978\uCABD \uC704 \u22EE \uBA54\uB274\uB97C \uB20C\uB7EC\uC694.", "\u300C\uC571 \uC124\uCE58\u300D\uB098 \u300C\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\u300D\uB97C \uB20C\uB7EC\uC694."]
  };
  var TOPICS = ["\uD559\uAD50\uC0DD\uD65C", "\uCE5C\uAD6C\uAD00\uACC4", "\uC9C4\uB85C", "\uB9C8\uC74C \uB098\uB214", "\uC815\uBCF4 \uB098\uB214"];
  var CONSULT_TOPICS = ["\uD559\uC2B5", "\uD559\uAD50\uC0DD\uD65C", "\uCE5C\uAD6C\uAD00\uACC4", "\uAC80\uC0AC \uACB0\uACFC \uC0C1\uB2F4", "\uBD80\uBAA8 \uB9C8\uC74C", "\uAE30\uD0C0"];


  // seuseuro.js \u2014 \uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C: \uC21C\uC11C\uB97C \uC815\uD558\uACE0, \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uACE0, \uC57D\uC18D\uC744 \uC9C0\uD0A4\uB294 \uC5F0\uC2B5
  var SS = { pick: [], start: null, timer: null, kidId: null };
  var ssPct = (a, b) => b ? Math.round(a / b * 100) : null;
  var ssPctTxt = (v) => v == null ? "-" : v + "%";
  var ssMin = (sec) => {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m ? `${m}\uBD84${s ? ` ${s}\uCD08` : ""}` : `${s}\uCD08`;
  };
  var ssDayShort = (ymd) => {
    const [y, m, d] = ymd.split("-").map(Number);
    return `${m}/${d}(${"\uC77C\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]})`;
  };
  function ssStopTimer() {
    clearInterval(SS.timer);
    SS.timer = null;
  }
  function ssTick() {
    const el = document.getElementById("ss-left");
    if (!el || !SS.start) return ssStopTimer();
    const limit = Number(el.dataset.limit), used = Math.floor((Date.now() - SS.start) / 1e3), left = limit - used;
    const bar = document.getElementById("ss-bar");
    if (bar) bar.style.width = Math.max(0, Math.min(100, left / limit * 100)) + "%";
    if (left >= 0) {
      el.textContent = ssMin(left);
      el.parentElement.classList.remove("over");
    } else {
      el.textContent = "\uAD1C\uCC2E\uC544, \uB05D\uAE4C\uC9C0 \uD574 \uBCF4\uC790";
      el.parentElement.classList.add("over");
    }
  }
  function ssProgramCard(staff) {
    const body = staff ? `<p class="muted small">\uC544\uC774\uB294 \uD560 \uC77C\uC758 \uC21C\uC11C\uB97C \uC815\uD558\uACE0, \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uACE0, \uC57D\uC18D\uC744 \uC9C0\uCF1C\uC694. \uBCF4\uD638\uC790\uB294 \uC9D1\uC5D0\uC11C \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uC8FC\uACE0, \uC120\uC0DD\uB2D8\uC740 \uC131\uACFC\uB97C \uD55C\uB208\uC5D0 \uBD10\uC694.</p>
      <div class="btn-row tight"><a class="btn" href="#/seuseuro">${ic("chart")} ${isAdmin() ? "\uC131\uACFC \uC9D1\uACC4 \u00B7 \uBBF8\uC158 \uAD00\uB9AC" : "\uC131\uACFC \uC9D1\uACC4 \uBCF4\uAE30"}</a><a class="btn ghost" href="#/kid">${ic("tablet")} \uC544\uC774 \uD654\uBA74</a></div>` : `<p class="muted small">\uC544\uC774\uAC00 \uC624\uB298 \uD560 \uC77C\uC744 \uC2A4\uC2A4\uB85C \uC815\uD558\uACE0 \uD574\uB0B4\uBA74, \uBCF4\uD638\uC790\uB2D8\uC774 \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uCE6D\uCC2C\uD574 \uC8FC\uC138\uC694.</p>
      <div class="btn-row tight"><a class="btn" href="#/stamp">${ic("star")} \uC624\uB298\uC758 \uB3C4\uC7A5 \uCC0D\uAE30</a>${S.st.children.length ? `<a class="btn ghost" href="#/kid/${S.st.children[0].id}/mission">${ic("flag")} \uC544\uC774 \uBBF8\uC158 \uD654\uBA74</a>` : ""}</div>`;
    return `<div class="card prog ss-feature">
      <div class="row-between"><h3>\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C</h3><span class="chip acc">\uC0C1\uC2DC \uC6B4\uC601</span></div>
      <div class="ss-pillars"><span>\u2460 \uC21C\uC11C \uC815\uD558\uAE30</span><span>\u2461 \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uAE30</span><span>\u2462 \uC57D\uC18D \uC9C0\uD0A4\uAE30</span></div>
      <div class="meta"><span>\uC544\uC774 \u00B7 \uBCF4\uD638\uC790 \uD568\uAED8</span><span>\uB9E4\uC77C \u00B7 \uC13C\uD130\uC640 \uC9D1\uC5D0\uC11C</span></div>
      ${body}</div>`;
  }
  async function ssKid(id, d) {
    if (SS.kidId !== id) Object.assign(SS, { kidId: id, pick: [], start: null });
    const r = await api(`/ss/kid/${id}`);
    const t = r.today, M = Object.fromEntries(r.missions.map((m) => [m.id, m]));
    const call = jo(d.child.name, "\uC544", "\uC57C");
    const phase = !t.order.length ? 0 : t.promise == null ? 1 : t.order.some((mid) => !t.done[mid]) ? 2 : 3;
    const steps = ["\uC21C\uC11C", "\uC57D\uC18D", "\uD574\uB0B4\uAE30"].map((l, i) => `<i class="${i < phase ? "on" : i === phase ? "on cur" : ""}"></i>`).join("");
    const head = `<div class="progress ss-prog" aria-label="\uC138 \uB2E8\uACC4 \uC911 ${Math.min(phase + 1, 3)}\uBC88\uC9F8">${steps}<span>${["1. \uC21C\uC11C \uC815\uD558\uAE30", "2. \uC57D\uC18D \uACE0\uB974\uAE30", "3. \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uAE30", "\uB2E4 \uD588\uC5B4\uC694!"][phase]}</span></div>`;
    if (!r.missions.length) return `<p class="q-text">\uC624\uB298\uC740 \uBBF8\uC158\uC774 \uC5C6\uC5B4\uC694</p>`;
    if (phase === 0) {
      const left = r.missions.filter((m) => !SS.pick.includes(m.id));
      return `${head}<p class="q-text">\uBB34\uC5C7\uBD80\uD130 \uD560\uAE4C? \uD558\uB098\uC529 \uB20C\uB7EC \uC21C\uC11C\uB97C \uC815\uD574\uC694</p>
      ${speakBtn(`${call}, \uC624\uB298 \uD560 \uC77C\uC774 ${r.missions.length}\uAC1C \uC788\uC5B4. \uBA3C\uC800 \uD560 \uAC83\uBD80\uD130 \uD558\uB098\uC529 \uB20C\uB7EC\uC11C \uC21C\uC11C\uB97C \uC815\uD574 \uBCF4\uC790.`)}
      ${SS.pick.map((mid, i) => `<div class="big step done"><span class="num">${i + 1}</span><span>${M[mid].icon} ${esc(M[mid].title)}</span><span class="tag">${M[mid].min}\uBD84</span></div>`).join("")}
      ${left.length ? `<p class="kid-label">${SS.pick.length ? "\uADF8\uB2E4\uC74C\uC5D0\uB294?" : "\uAC00\uC7A5 \uBA3C\uC800 \uD560 \uC77C"}</p>` + left.map((m) => `<button class="big step" data-act="ssPick" data-arg="${m.id}"><span class="num">?</span><span>${m.icon} ${esc(m.title)}</span><span class="tag">${m.min}\uBD84</span></button>`).join("") : ""}
      <div class="btn-row">${!left.length ? `<button class="btn big-btn" data-act="ssOrder">\uC774 \uC21C\uC11C\uB85C \uD560\uB798\uC694</button>` : ""}${SS.pick.length ? `<button class="btn ghost" data-act="ssPickReset">\uB2E4\uC2DC \uC815\uD558\uAE30</button>` : ""}</div>`;
    }
    if (phase === 1) {
      return `${head}<p class="q-text">\uC624\uB298 \uB098\uC758 \uC57D\uC18D\uC744 \uD558\uB098 \uACE8\uB77C\uC694</p>
      ${speakBtn("\uC624\uB298 \uC9C0\uD0AC \uC57D\uC18D\uC744 \uD558\uB098 \uACE8\uB77C \uBCF4\uC790. \uB05D\uB098\uBA74 \uBCF4\uD638\uC790\uB2D8\uC774 \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uC904 \uAC70\uC57C.")}
      <div class="opts">${r.promises.map((p, i) => `<button class="big opt" data-act="ssPromise" data-arg="${i}">${esc(p)}</button>`).join("")}</div>`;
    }
    if (phase === 2) {
      const mid = t.order.find((x) => !t.done[x]), m = M[mid], n = t.order.indexOf(mid) + 1;
      const list = t.order.map((x, i) => {
        const dn = t.done[x];
        return `<div class="big step${dn ? " done" : ""}${x === mid ? " now" : ""}"><span class="num">${dn ? ic("check") : i + 1}</span><span>${M[x].icon} ${esc(M[x].title)}</span><span class="tag">${dn ? dn.inTime ? "\uC2DC\uAC04 \uC548\uC5D0!" : "\uD574\uB0C8\uC5B4\uC694" : `${M[x].min}\uBD84`}</span></div>`;
      }).join("");
      const running = SS.start && SS.startMid === mid;
      return `${head}<div class="card ss-promise"><span class="chip acc">\uC624\uB298\uC758 \uC57D\uC18D</span> <b>${esc(r.promises[t.promise])}</b></div>
      <div class="q-box center-text ss-now">
        <p class="kid-label">${n}\uBC88\uC9F8 \uD560 \uC77C</p>
        <p class="q-text ss-task">${m.icon} ${esc(m.title)}</p>
        ${speakBtn(`${n}\uBC88\uC9F8 \uD560 \uC77C\uC740 ${m.title}\uC774\uC57C. ${m.min}\uBD84 \uC548\uC5D0 \uD574 \uBCF4\uC790.`)}
        ${running ? `<div class="ss-clock"><span class="muted small">\uB0A8\uC740 \uC2DC\uAC04</span><b id="ss-left" data-limit="${m.min * 60}">${ssMin(m.min * 60)}</b></div><div class="bar ss-bar"><i id="ss-bar" style="width:100%"></i></div>
          <button class="btn big-btn" data-act="ssDone" data-arg="${mid}">\uB2E4 \uD588\uC5B4\uC694!</button>` : `<p>${m.min}\uBD84 \uC548\uC5D0 \uD574 \uBCFC\uAE4C?</p><button class="btn big-btn" data-act="ssStart" data-arg="${mid}">\uC2DC\uC791\uD558\uAE30</button>`}
      </div>
      <p class="kid-label">\uB0B4\uAC00 \uC815\uD55C \uC21C\uC11C</p>${list}`;
    }
    const inTime = t.order.filter((x) => t.done[x].inTime).length;
    return `${head}<div class="q-box center-text"><div class="slot full big-star" aria-hidden="true">${ic("star")}</div>
      <p class="q-text">\uC624\uB298 \uD560 \uC77C \uB05D!</p>
      <p>${t.order.length}\uAC1C \uC911 <b>${inTime}\uAC1C</b>\uB97C \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0C8\uC5B4\uC694.${t.sticker ? " \uC2A4\uD2F0\uCEE4\uB97C \uBC1B\uC558\uC5B4\uC694!" : ""}</p>
      ${speakBtn(`\uC624\uB298 \uD560 \uC77C \uB05D! \uC815\uD55C \uC21C\uC11C\uB300\uB85C \uB2E4 \uD574\uB0C8\uC5B4. \uC774\uC81C \uBCF4\uD638\uC790\uB2D8\uAED8 \uB3C4\uC7A5\uC744 \uBC1B\uC544 \uBCF4\uC790.`)}
      <div class="card ss-promise"><span class="chip acc">\uC624\uB298\uC758 \uC57D\uC18D</span> <b>${esc(r.promises[t.promise])}</b><p class="muted small" style="margin:6px 0 0">${t.promiseKept === true ? "\uBCF4\uD638\uC790\uB2D8\uC774 \uC57D\uC18D \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uC92C\uC5B4\uC694!" : "\uBCF4\uD638\uC790\uB2D8\uAED8 \uC57D\uC18D\uC744 \uC9C0\uCF30\uB294\uC9C0 \uB3C4\uC7A5\uC744 \uBC1B\uC544\uC694."}</p></div>
      <a class="btn ghost" href="#/kid/${id}/stickers">\uC2A4\uD2F0\uCEE4 \uBCF4\uB7EC \uAC00\uAE30</a></div>`;
  }
  var SS_PARENT = {
    async stamp() {
      const kids = S.st.children;
      if (!kids.length) return empty("\uC544\uC774\uC640 \uC5F0\uACB0\uB41C \uB4A4\uC5D0 \uC4F8 \uC218 \uC788\uC5B4\uC694. \uB354\uBCF4\uAE30 \u2192 \uC544\uC774 \uC5F0\uACB0\uD558\uAE30\uC5D0\uC11C \uCD08\uB300 \uCF54\uB4DC\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.");
      const all = await Promise.all(kids.map((k) => api(`/ss/kid/${k.id}`)));
      return `<p class="muted small">\uC544\uC774\uAC00 \uC21C\uC11C\uB97C \uC815\uD558\uACE0 \uD574\uB0B8 \uC77C\uC5D0 \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uC8FC\uC138\uC694. \uACB0\uACFC\uBCF4\uB2E4 "\uC2A4\uC2A4\uB85C \uD574 \uBCF8 \uAC83"\uC744 \uCE6D\uCC2C\uD574 \uC8FC\uBA74 \uC88B\uC544\uC694.</p>` + kids.map((k, ki) => {
        const r = all[ki], t = r.today, M = Object.fromEntries(r.missions.map((m) => [m.id, m]));
        const order = t.order.length ? t.order : r.missions.map((m) => m.id);
        const rows = order.map((mid) => {
          const m = M[mid], dn = t.done[mid], st = t.stamps[mid];
          if (!m) return "";
          return `<div class="enr-row ss-row"><span class="ss-ico" aria-hidden="true">${m.icon}</span>
            <div class="grow"><b>${esc(m.title)}</b><span class="muted small"> \u00B7 \uBAA9\uD45C ${m.min}\uBD84</span><br>
              <span class="small">${dn ? `${ssMin(dn.sec)} \uAC78\uB838\uC5B4\uC694 ${dn.inTime ? '<span class="chip acc">\uC2DC\uAC04 \uC548\uC5D0</span>' : '<span class="chip">\uC870\uAE08 \uB2A6\uC5C8\uC5B4\uC694</span>'}` : '<span class="muted">\uC544\uC9C1 \uC548 \uD588\uC5B4\uC694</span>'}</span></div>
            <button class="ss-stamp${st ? " on" : ""}" data-act="ssStamp" data-arg="${k.id}|${mid}" aria-pressed="${!!st}" ${dn ? "" : "disabled"}>${st ? "\uCC38 \uC798\uD588\uC5B4\uC694" : "\uB3C4\uC7A5 \uCF85"}</button></div>`;
        }).join("");
        const week = r.week.map((w) => `<div class="ss-day${w.date === S.st.today ? " today" : ""}"><span class="small"><b>${Number(w.date.slice(8))}</b><br>${ssDayShort(w.date).slice(-2, -1)}</span>
          <div class="ss-dots">${Array.from({ length: w.total }, (_, i) => `<i class="${i < w.stamps ? "on" : ""}"></i>`).join("")}</div>
          <span class="tiny">${w.promise ? "\uC57D\uC18D \u2713" : ""}</span></div>`).join("");
        return `<div class="card"><div class="row-between"><h3><span aria-hidden="true">${k.avatar}</span> ${esc(k.name)}\uC758 \uC624\uB298</h3><a class="mini" href="#/kid/${k.id}/mission">\uBBF8\uC158 \uD654\uBA74</a></div>
          ${t.order.length ? `<p class="small">\uC21C\uC11C\uB97C \uC2A4\uC2A4\uB85C \uC815\uD588\uC5B4\uC694: ${t.order.map((x) => esc(M[x]?.title || "")).join(" \u2192 ")}</p>` : '<p class="muted small">\uC544\uC9C1 \uC624\uB298 \uC21C\uC11C\uB97C \uC815\uD558\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC544\uC774 \uBBF8\uC158 \uD654\uBA74\uC744 \uC5F4\uC5B4 \uD568\uAED8 \uC2DC\uC791\uD574 \uBCF4\uC138\uC694.</p>'}
          <div class="sublist">${rows}</div>
          ${t.promise != null ? `<div class="confirm"><b>\uC624\uB298\uC758 \uC57D\uC18D \u00B7 ${esc(r.promises[t.promise])}</b>
            <div class="seg">${[[1, "\uC57D\uC18D \uC9C0\uCF30\uC5B4\uC694"], [0, "\uB2E4\uC74C\uC5D0 \uB2E4\uC2DC \uD574\uC694"]].map(([v, l]) => `<button data-act="ssKept" data-arg="${k.id}|${v}" aria-pressed="${t.promiseKept === !!v}">${l}</button>`).join("")}</div></div>` : ""}
          <h3 class="sub" style="margin-top:14px">\uC774\uBC88 \uC8FC \uB3C4\uC7A5\uD310</h3><div class="ss-week">${week}</div></div>`;
      }).join("");
    }
  };
  var SS_STAFF = {
    async seuseuro() {
      const ui = S.ui.ss ||= { add: false };
      const r = await api("/ss/summary");
      const s = r.summary;
      const kpi = [
        [s.kids + "\uBA85", "\uC774\uBC88 \uC8FC \uCC38\uC5EC \uC544\uC774"],
        [ssPctTxt(s.doneRate), "\uBBF8\uC158 \uC644\uB8CC\uC728"],
        [ssPctTxt(s.inTimeRate), "\uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B8 \uBE44\uC728"],
        [ssPctTxt(s.promiseRate), "\uC57D\uC18D \uC9C0\uD0A8 \uBE44\uC728"],
        [s.orderRate == null ? "-" : s.orderRate + "%", "\uC2A4\uC2A4\uB85C \uC21C\uC11C \uC815\uD55C \uB0A0"],
        [s.stamps + "\uAC1C", "\uBCF4\uD638\uC790 \uB3C4\uC7A5"]
      ];
      const W = 640, H = 200, pad = 28, bw = (W - pad * 2) / r.days.length;
      const chart = `<svg viewBox="0 0 ${W} ${H + 30}" role="img" aria-label="\uCD5C\uADFC 7\uC77C \uBBF8\uC158 \uC644\uB8CC\uC728\uACFC \uC2DC\uAC04 \uC548 \uC644\uB8CC\uC728">
        ${[0, 50, 100].map((v) => `<line x1="${pad}" x2="${W - pad}" y1="${H - v / 100 * (H - 20)}" y2="${H - v / 100 * (H - 20)}" stroke="var(--line)"/><text x="${pad - 6}" y="${H - v / 100 * (H - 20) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${v}</text>`).join("")}
        ${r.days.map((d, i) => {
        const x = pad + i * bw, h1 = (d.doneRate || 0) / 100 * (H - 20), h2 = (d.inTimeRate || 0) / 100 * (H - 20), w = bw * 0.32;
        return `<rect x="${x + bw * 0.16}" y="${H - h1}" width="${w}" height="${h1}" rx="4" fill="var(--brand-2)"><title>${d.date} \uC644\uB8CC ${ssPctTxt(d.doneRate)}</title></rect>
          <rect x="${x + bw * 0.52}" y="${H - h2}" width="${w}" height="${h2}" rx="4" fill="var(--sun)"><title>${d.date} \uC2DC\uAC04 \uC548 ${ssPctTxt(d.inTimeRate)}</title></rect>
          <text x="${x + bw / 2}" y="${H + 18}" font-size="12" text-anchor="middle" fill="var(--muted)">${ssDayShort(d.date)}</text>`;
      }).join("")}</svg>
      <div class="ss-legend"><span><i style="background:var(--brand-2)"></i>\uBBF8\uC158 \uC644\uB8CC\uC728</span><span><i style="background:var(--sun)"></i>\uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B8 \uBE44\uC728</span></div>`;
      const rows = r.kids.map((k) => `<tr><td class="ss-name"><span aria-hidden="true">${k.avatar}</span> ${esc(k.name)}</td>
        <td><div class="ss-spark" aria-label="\uCD5C\uADFC 7\uC77C \uC644\uB8CC\uC728">${k.week.map((v) => `<i style="height:${Math.max(4, v || 0)}%" class="${v == null ? "none" : ""}" title="${v == null ? "\uAE30\uB85D \uC5C6\uC74C" : v + "%"}"></i>`).join("")}</div></td>
        <td>${ssPctTxt(k.doneRate)}</td><td>${ssPctTxt(k.inTimeRate)}</td><td>${ssPctTxt(k.promiseRate)}</td><td>${k.stamps}</td>
        <td><a class="mini" href="#/kid/${k.id}/mission">\uC5F4\uAE30</a></td></tr>`).join("");
      const missions = r.missions.map((m) => `<div class="enr-row"><span class="ss-ico" aria-hidden="true">${m.icon}</span><div class="grow"><b>${esc(m.title)}</b> <span class="muted small">\uBAA9\uD45C ${m.min}\uBD84</span></div>
        ${isAdmin() ? `<button class="mini" data-act="ssDelMission" data-arg="${m.id}" ${r.missions.length <= 1 ? "disabled" : ""}>\uBE7C\uAE30</button>` : ""}</div>`).join("");
      return `${ssProgramCardMini()}
      <div class="kpis">${kpi.map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
      <div class="card chartbox"><h3>\uCD5C\uADFC 7\uC77C \uD750\uB984</h3>${chart}</div>
      <div class="card"><h3>\uC544\uC774\uBCC4 \uC131\uACFC \u00B7 \uCD5C\uADFC 7\uC77C</h3>
        <div class="tbl-wrap"><table><thead><tr><th>\uC544\uC774</th><th>7\uC77C \uD750\uB984</th><th>\uC644\uB8CC</th><th>\uC2DC\uAC04 \uC548</th><th>\uC57D\uC18D</th><th>\uB3C4\uC7A5</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="muted small">\uC644\uB8CC\uC728\uC740 \uC815\uD55C \uBBF8\uC158 \uC911 \uB05D\uB0B8 \uBE44\uC728, \uC2DC\uAC04 \uC548 \uBE44\uC728\uC740 \uB05D\uB0B8 \uBBF8\uC158 \uC911 \uBAA9\uD45C \uC2DC\uAC04 \uC548\uC5D0 \uD55C \uBE44\uC728, \uC57D\uC18D\uC740 \uBCF4\uD638\uC790\uAC00 "\uC9C0\uCF30\uC5B4\uC694"\uB97C \uB204\uB978 \uB0A0\uC758 \uBE44\uC728\uC774\uC5D0\uC694.</p></div>
      <div class="card"><h3>\uC624\uB298\uC758 \uBBF8\uC158 \uBAA9\uB85D</h3><p class="muted small">\uBAA8\uB4E0 \uC544\uC774\uC5D0\uAC8C \uAC19\uC740 \uBBF8\uC158\uC774 \uBCF4\uC5EC\uC694. \uC544\uC774\uB294 \uC774 \uC911\uC5D0\uC11C \uC21C\uC11C\uB97C \uC2A4\uC2A4\uB85C \uC815\uD574\uC694. (\uCD5C\uB300 6\uAC1C)</p>
        <div class="sublist">${missions}</div>
        ${!isAdmin() ? '<p class="muted small">\uBBF8\uC158 \uCD94\uAC00\u00B7\uBE7C\uAE30\uB294 \uAD00\uB9AC\uC790\uAC00 \uD574\uC694.</p>' : ui.add ? `<form class="card form" data-form="ssMission" style="margin-top:10px">
          <div class="grid2">${field("title", "\uD560 \uC77C", { max: 20, ph: "\uC608: \uC2E0\uBC1C \uC815\uB9AC\uD558\uAE30" })}${field("min", "\uBAA9\uD45C \uC2DC\uAC04(\uBD84)", { type: "number", value: 5 })}</div>
          <div class="field"><label for="f-icon">\uADF8\uB9BC</label><select class="inp" id="f-icon" name="icon">${["\uD83D\uDCDA", "\uD83C\uDF92", "\uD83E\uDDF9", "\uD83E\uDEA5", "\uD83E\uDDE6", "\uD83C\uDF7D\uFE0F", "\u270F\uFE0F", "\uD83E\uDDFA", "\uD83D\uDC5F", "\uD83C\uDF31"].map((e) => `<option>${e}</option>`).join("")}</select></div>
          <p class="err form-err"></p><div class="btn-row"><button class="btn">\uBBF8\uC158 \uCD94\uAC00</button><button type="button" class="btn ghost" data-act="ssAdd">\uCDE8\uC18C</button></div></form>` : r.missions.length < 6 ? `<button class="btn ghost full-btn" data-act="ssAdd" style="margin-top:10px">${ic("plus")} \uBBF8\uC158 \uCD94\uAC00</button>` : ""}
      </div>`;
    }
  };
  var ssProgramCardMini = () => `<div class="card ss-feature"><div class="ss-pillars"><span>\u2460 \uC21C\uC11C \uC815\uD558\uAE30</span><span>\u2461 \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uAE30</span><span>\u2462 \uC57D\uC18D \uC9C0\uD0A4\uAE30</span></div>
    <p class="muted small" style="margin:8px 0 0">\uC544\uC774 \uD654\uBA74\uC758 "\uBBF8\uC158"\uC5D0\uC11C \uC544\uC774\uAC00 \uC9C1\uC811 \uD558\uACE0, \uBCF4\uD638\uC790\uB294 "\uC624\uB298\uC758 \uB3C4\uC7A5"\uC5D0\uC11C \uCE6D\uCC2C \uB3C4\uC7A5\uC744 \uCC0D\uC5B4\uC694.</p></div>`;
  var SS_ACTIONS = {
    ssPick(a) {
      SS.pick.push(Number(a));
      render(false);
    },
    ssPickReset() {
      SS.pick = [];
      render(false);
    },
    async ssOrder() {
      await api(`/ss/kid/${SS.kidId}`, { method: "POST", body: { act: "order", order: SS.pick } });
      SS.pick = [];
      render(true);
    },
    async ssPromise(a) {
      await api(`/ss/kid/${SS.kidId}`, { method: "POST", body: { act: "promise", idx: Number(a) } });
      render(true);
    },
    ssStart(a) {
      SS.start = Date.now();
      SS.startMid = Number(a);
      ssStopTimer();
      render(false);
    },
    async ssDone(a) {
      const sec = Math.max(1, Math.round((Date.now() - (SS.start || Date.now())) / 1e3));
      ssStopTimer();
      SS.start = null;
      const res = await api(`/ss/kid/${SS.kidId}`, { method: "POST", body: { act: "done", mid: Number(a), sec } });
      toast(res.inTime ? "\uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0C8\uC5B4\uC694! \uBA4B\uC838\uC694" : "\uB05D\uAE4C\uC9C0 \uD574\uB0C8\uC5B4\uC694! \uB300\uB2E8\uD574\uC694");
      await refreshKid();
      render(true);
    },
    async ssStamp(a) {
      const [cid, mid] = a.split("|").map(Number);
      const res = await api(`/ss/stamp/${cid}`, { method: "POST", body: { mid } });
      if (res.on) toast("\uB3C4\uC7A5 \uCF85! \uCE6D\uCC2C\uC744 \uBCF4\uB0C8\uC5B4\uC694");
      render(false);
    },
    async ssKept(a) {
      const [cid, v] = a.split("|").map(Number);
      await api(`/ss/stamp/${cid}`, { method: "POST", body: { promiseKept: !!v } });
      toast(v ? "\uC57D\uC18D \uB3C4\uC7A5\uC744 \uCC0D\uC5C8\uC5B4\uC694" : "\uB2E4\uC74C\uC5D0 \uB2E4\uC2DC \uD574 \uBCF4\uAE30\uB85C \uD588\uC5B4\uC694");
      render(false);
    },
    ssAdd() {
      S.ui.ss.add = !S.ui.ss.add;
      render(false);
    },
    async ssDelMission(a) {
      await api(`/ss/missions/${a}`, { method: "DELETE" });
      toast("\uBBF8\uC158\uC744 \uBE90\uC5B4\uC694");
      render(false);
    }
  };
  var SS_FORMS = {
    async ssMission(d) {
      const min = Number(d.min);
      if (!d.title.trim()) throw new Error("\uD560 \uC77C\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (!(min >= 1 && min <= 120)) throw new Error("\uBAA9\uD45C \uC2DC\uAC04\uC740 1~120\uBD84\uC73C\uB85C \uC801\uC5B4 \uC8FC\uC138\uC694.");
      await api("/ss/missions", { method: "POST", body: { title: d.title.trim(), min, icon: d.icon } });
      S.ui.ss.add = false;
      toast("\uBBF8\uC158\uC744 \uCD94\uAC00\uD588\uC5B4\uC694");
      render(false);
    }
  };

  // manual.js \u2014 \uC0AC\uC6A9 \uC548\uB0B4 (\uC5ED\uD560\uBCC4 \uC720\uC800 \uC2A4\uD1A0\uB9AC + \uB530\uB77C \uD558\uAE30)
  var MANUAL = {
    flow: {
      label: "\uD55C\uB208\uC5D0 \uBCF4\uAE30",
      intro: "\uD568\uAED8\uD558\uB791 \uC571\uC740 \uC120\uC0DD\uB2D8, \uBCF4\uD638\uC790, \uC544\uC774\uAC00 \uD568\uAED8 \uC368\uC694. \uD55C \uC0AC\uB78C\uC774 \uAE30\uB85D\uD558\uBA74 \uB2E4\uB978 \uC0AC\uB78C \uD654\uBA74\uC5D0 \uBC14\uB85C \uC774\uC5B4\uC838\uC694.",
      stories: [],
      sections: []
    },
    admin: {
      label: "\uAD00\uB9AC\uC790",
      who: "admin",
      intro: "\uC13C\uD130 \uC804\uCCB4\uB97C \uCC45\uC784\uC838\uC694. \uACC4\uC815, \uC544\uC774 \uBA85\uB2E8, \uD504\uB85C\uADF8\uB7A8 \uAC1C\uC124, \uC2E4\uC801 \uBCF4\uACE0, \uBC31\uC5C5\uC744 \uB9E1\uC544\uC694. \uC120\uC0DD\uB2D8\uC774 \uD560 \uC218 \uC788\uB294 \uC77C\uB3C4 \uBAA8\uB450 \uD560 \uC218 \uC788\uC5B4\uC694.",
      stories: [
        ["\uAD00\uB9AC\uC790", "\uC0C8 \uC120\uC0DD\uB2D8\uC5D0\uAC8C \uACC4\uC815\uC744 \uB9CC\uB4E4\uC5B4 \uC8FC\uACE0 \uC2F6\uC5B4\uC694", "\uACC4\uC815 \uAD00\uB9AC\uC5D0\uC11C \uC5ED\uD560(\uC120\uC0DD\uB2D8/\uAD00\uB9AC\uC790)\uC744 \uACE8\uB77C \uACC4\uC815\uC744 \uB9CC\uB4E4\uC5B4\uC694."],
        ["\uAD00\uB9AC\uC790", "\uC0C8\uB85C \uC628 \uC544\uC774\uB97C \uB4F1\uB85D\uD558\uACE0 \uBCF4\uD638\uC790\uC640 \uC5F0\uACB0\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uC544\uC774 \uBA85\uB2E8\uC5D0\uC11C \uB4F1\uB85D\uD558\uACE0, \uCD08\uB300 \uCF54\uB4DC\uB97C \uB9CC\uB4E4\uC5B4 \uBCF4\uD638\uC790\uC5D0\uAC8C \uC804\uD574\uC694."],
        ["\uAD00\uB9AC\uC790", "\uAE30\uAD00\uC5D0 \uB0BC \uC2E4\uC801\uC744 \uB530\uB85C \uC138\uC9C0 \uC54A\uACE0 \uC2F6\uC5B4\uC694", "\uBCF4\uACE0\uC11C\uAC00 \uCD9C\uACB0\u00B7\uC218\uAC15 \uAE30\uB85D\uC73C\uB85C \uC2E4\uC778\uC6D0, \uC5F0\uC778\uC6D0, \uCD9C\uC11D\uB960\uC744 \uC790\uB3D9\uC73C\uB85C \uACC4\uC0B0\uD574\uC694."],
        ["\uAD00\uB9AC\uC790", "\uC13C\uD130 \uAE30\uB85D\uC744 \uC783\uC5B4\uBC84\uB9AC\uC9C0 \uC54A\uACE0 \uC2F6\uC5B4\uC694", "\uACC4\uC815 \uAD00\uB9AC\uC5D0\uC11C \uBC31\uC5C5 \uD30C\uC77C\uC744 \uB0B4\uB824\uBC1B\uC544 \uC548\uC804\uD55C \uACF3\uC5D0 \uBCF4\uAD00\uD574\uC694."]
      ],
      sections: [
        ["\uAD00\uB9AC\uC790 \uBAA8\uB4DC\uB85C \uB4E4\uC5B4\uAC00\uAE30", [
          "\uB85C\uADF8\uC778 \uD654\uBA74\uC5D0\uC11C \uAD00\uB9AC\uC790 \uC544\uC774\uB514\uC640 \uBE44\uBC00\uBC88\uD638\uB97C \uB123\uC5B4\uC694. (\uB9E8 \uC704 \uBA54\uB274\uC758 '\uAD00\uB9AC\uC790' \uBC84\uD2BC\uC73C\uB85C\uB3C4 \uB4E4\uC5B4\uAC00\uC694)",
          "\uC624\uB978\uCABD \uC704 \uC774\uB984 \uC606\uC5D0 '\uAD00\uB9AC\uC790'\uAC00 \uBCF4\uC774\uACE0, \uC704\uCABD \uBA54\uB274\uC5D0 '\uBCF4\uACE0\uC11C'\uAC00 \uC788\uC73C\uBA74 \uAD00\uB9AC\uC790 \uBAA8\uB4DC\uC608\uC694.",
          "\uCC98\uC74C \uC124\uCE58\uD560 \uB54C \uB9CC\uB4E0 \uACC4\uC815\uC774 \uCCAB \uAD00\uB9AC\uC790\uC608\uC694."
        ], "more"],
        ["\uC120\uC0DD\uB2D8 \u00B7 \uAD00\uB9AC\uC790 \uACC4\uC815 \uB9CC\uB4E4\uAE30", [
          "\uB354\uBCF4\uAE30 \u2192 \uACC4\uC815 \uAD00\uB9AC \u00B7 \uBC31\uC5C5\uC73C\uB85C \uB4E4\uC5B4\uAC00\uC694.",
          "'\uC120\uC0DD\uB2D8 \uACC4\uC815 \uB9CC\uB4E4\uAE30'\uC5D0\uC11C \uC5ED\uD560\uC744 \uACE8\uB77C\uC694. \uC218\uC5C5\uB9CC \uB9E1\uC73C\uBA74 '\uC120\uC0DD\uB2D8', \uC6B4\uC601\uAE4C\uC9C0 \uB9E1\uC73C\uBA74 '\uAD00\uB9AC\uC790'.",
          "\uC774\uB984, \uC544\uC774\uB514, \uCC98\uC74C \uBE44\uBC00\uBC88\uD638\uB97C \uB123\uACE0 \uB9CC\uB4E4\uC5B4\uC694. \uB85C\uADF8\uC778 \uB4A4 \uBE44\uBC00\uBC88\uD638\uB97C \uBC14\uAFB8\uB3C4\uB85D \uC548\uB0B4\uD574 \uC8FC\uC138\uC694.",
          "\uADF8\uB9CC\uB454 \uC120\uC0DD\uB2D8\uC740 '\uACC4\uC815 \uB044\uAE30'\uB85C \uB9C9\uC544\uC694."
        ], "accounts"],
        ["\uC544\uC774 \uB4F1\uB85D \u00B7 \uBCF4\uD638\uC790 \uC5F0\uACB0", [
          "\uB354\uBCF4\uAE30 \u2192 \uC544\uC774 \uBA85\uB2E8\uC5D0\uC11C \uC544\uC774 \uC774\uB984, \uD559\uB144, \uCE90\uB9AD\uD130\uB97C \uB4F1\uB85D\uD574\uC694.",
          "\uC544\uC774\uB9C8\uB2E4 \uCD08\uB300 \uCF54\uB4DC\uB97C \uB9CC\uB4E4\uC5B4 \uC571 \uC8FC\uC18C\uC640 \uD568\uAED8 \uBCF4\uD638\uC790\uC5D0\uAC8C \uC804\uD574\uC694.",
          "\uC13C\uD130\uB97C \uADF8\uB9CC\uB454 \uC544\uC774\uB294 '\uADF8\uB9CC \uB2E4\uB2D8\uC73C\uB85C'\uB97C \uB20C\uB7EC\uC694. \uAE30\uB85D\uC740 \uB0A8\uC544\uC694."
        ], "children"],
        ["\uD504\uB85C\uADF8\uB7A8 \uC5F4\uAE30 \u00B7 \uACE0\uCE58\uAE30 \u00B7 \uB9C8\uAC10", [
          "\uD504\uB85C\uADF8\uB7A8 \u2192 '\uC0C8 \uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30'\uC5D0\uC11C \uC774\uB984, \uC124\uBA85, \uB300\uC0C1, \uC77C\uC815, \uC815\uC6D0\uC744 \uC801\uC5B4\uC694.",
          "\uD3EC\uC2A4\uD130(\uC6F9 \uC790\uBCF4) \uC0AC\uC9C4\uC744 \uD55C \uC7A5 \uC62C\uB9AC\uBA74 \uBCF4\uD638\uC790 \uD654\uBA74\uC5D0 \uD06C\uAC8C \uBCF4\uC5EC\uC694.",
          "\uB2E4 \uCC28\uBA74 '\uBAA8\uC9D1 \uB9C8\uAC10', \uB2E4\uC2DC \uBC1B\uC73C\uB824\uBA74 '\uB2E4\uC2DC \uC5F4\uAE30'."
        ], "programs"],
        ["\uBCF4\uACE0\uC11C \u00B7 \uC2E4\uC801 \uBCF4\uAE30", [
          "\uC704\uCABD \uBA54\uB274 '\uBCF4\uACE0\uC11C'\uC5D0\uC11C \uC6D4, \uBD84\uAE30, \uC5F0\uB3C4\uB97C \uACE8\uB77C\uC694.",
          "\uC2E4\uC778\uC6D0\uC740 \uD55C \uBC88 \uC774\uC0C1 \uCD9C\uC11D\uD55C \uC544\uC774 \uC218, \uC5F0\uC778\uC6D0\uC740 \uCD9C\uC11D \uAE30\uB85D \uC218\uC608\uC694.",
          "'\uC5D1\uC140(CSV) \uB0B4\uB824\uBC1B\uAE30'\uB85C \uD30C\uC77C\uC744 \uBC1B\uC544\uC694."
        ], "report"],
        ["\uC2E0\uACE0 \uD655\uC778 \u00B7 \uBC31\uC5C5", [
          "\uB354\uBCF4\uAE30 \u2192 \uC2E0\uACE0 \uD655\uC778\uC5D0\uC11C \uC2E0\uACE0\uB41C \uAE00\uACFC \uB313\uAE00\uC744 \uC228\uAE30\uAC70\uB098 \uADF8\uB300\uB85C \uB46C\uC694.",
          "\uB354\uBCF4\uAE30 \u2192 \uACC4\uC815 \uAD00\uB9AC \u00B7 \uBC31\uC5C5\uC5D0\uC11C '\uBC31\uC5C5 \uD30C\uC77C \uB0B4\uB824\uBC1B\uAE30'. \uC8FC 1\uD68C \uC774\uC0C1 \uBC1B\uC544 USB\uB098 \uD074\uB77C\uC6B0\uB4DC\uC5D0 \uBCF4\uAD00\uD574\uC694."
        ], "moderation"],
        ["\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C \uBBF8\uC158 \uAD00\uB9AC", [
          "\uD504\uB85C\uADF8\uB7A8 \u2192 \uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C \uCE74\uB4DC \u2192 '\uC131\uACFC \uC9D1\uACC4 \u00B7 \uBBF8\uC158 \uAD00\uB9AC'.",
          "'\uBBF8\uC158 \uCD94\uAC00'\uB85C \uD560 \uC77C\uACFC \uBAA9\uD45C \uC2DC\uAC04\uC744 \uB123\uACE0, '\uBE7C\uAE30'\uB85C \uC9C0\uC6CC\uC694. \uBBF8\uC158\uC740 \uCD5C\uB300 6\uAC1C\uC608\uC694."
        ], "seuseuro"]
      ]
    },
    teacher: {
      label: "\uC120\uC0DD\uB2D8",
      who: "center",
      intro: "\uC544\uC774\uB4E4\uC744 \uC9C1\uC811 \uB9CC\uB098\uB294 \uC218\uC5C5\uACFC \uB3CC\uBD04\uC744 \uB9E1\uC544\uC694. \uCD9C\uACB0, \uC2E0\uCCAD \uD655\uC778, \uACF5\uC9C0, \uC0C1\uB2F4\uC5D0 \uC9D1\uC911\uD560 \uC218 \uC788\uAC8C \uC6B4\uC601 \uBA54\uB274\uB294 \uBE60\uC838 \uC788\uC5B4\uC694.",
      stories: [
        ["\uC120\uC0DD\uB2D8", "\uC624\uB298 \uB204\uAC00 \uC654\uB294\uC9C0 \uBE60\uB974\uAC8C \uAE30\uB85D\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uCD9C\uACB0 \uD654\uBA74\uC5D0\uC11C \uBC84\uD2BC \uD55C \uBC88\uC73C\uB85C \uCD9C\uC11D\u00B7\uC9C0\uAC01\u00B7\uC870\uD1F4\u00B7\uACB0\uC11D\uC744 \uB0A8\uACA8\uC694."],
        ["\uC120\uC0DD\uB2D8", "\uD504\uB85C\uADF8\uB7A8\uC5D0 \uB4E4\uC5B4\uC628 \uC2E0\uCCAD\uC744 \uC815\uB9AC\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uD504\uB85C\uADF8\uB7A8 \u2192 \uC2E0\uCCAD \uAD00\uB9AC\uC5D0\uC11C \uC2B9\uC778\u00B7\uB300\uAE30\u00B7\uCDE8\uC18C\uB97C \uB20C\uB7EC\uC694."],
        ["\uC120\uC0DD\uB2D8", "\uBCF4\uD638\uC790\uC5D0\uAC8C \uC13C\uD130 \uC18C\uC2DD\uC744 \uC54C\uB9AC\uACE0 \uC2F6\uC5B4\uC694", "\uACF5\uC9C0\uC5D0 \uC885\uB958\uB97C \uACE8\uB77C \uC4F0\uBA74 \uBCF4\uD638\uC790 \uD648\uC5D0 \uBC14\uB85C \uB5A0\uC694."],
        ["\uC120\uC0DD\uB2D8", "\uC798\uD55C \uC544\uC774\uB97C \uBC14\uB85C \uCE6D\uCC2C\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uC544\uC774 \uBA85\uB2E8\uC5D0\uC11C '\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4'\uB97C \uB20C\uB7EC\uC694."]
      ],
      sections: [
        ["\uC120\uC0DD\uB2D8\uC73C\uB85C \uB4E4\uC5B4\uAC00\uAE30", [
          "\uAD00\uB9AC\uC790\uC5D0\uAC8C \uBC1B\uC740 \uC544\uC774\uB514\uC640 \uCC98\uC74C \uBE44\uBC00\uBC88\uD638\uB85C \uB85C\uADF8\uC778\uD574\uC694. (\uB9E8 \uC704 \uBA54\uB274\uC758 '\uC120\uC0DD\uB2D8' \uBC84\uD2BC\uC73C\uB85C\uB3C4 \uB4E4\uC5B4\uAC00\uC694)",
          "\uCC98\uC74C \uB85C\uADF8\uC778\uD558\uBA74 \uB354\uBCF4\uAE30 \u2192 \uB0B4 \uC815\uBCF4\uC5D0\uC11C \uBE44\uBC00\uBC88\uD638\uB97C \uBC14\uAFD4 \uC8FC\uC138\uC694.",
          "\uC704\uCABD \uBA54\uB274\uB294 \uCD9C\uACB0 \u00B7 \uD504\uB85C\uADF8\uB7A8 \u00B7 \uACF5\uC9C0 \u00B7 \uB354\uBCF4\uAE30\uC608\uC694."
        ], "me"],
        ["\uCD9C\uACB0 \uAE30\uB85D\uD558\uAE30", [
          "\uCD9C\uACB0 \uBA54\uB274\uC5D0\uC11C \uB0A0\uC9DC\uC640 \uAD6C\uBD84(\uC13C\uD130 \uC774\uC6A9, \uD504\uB85C\uADF8\uB7A8)\uC744 \uACE8\uB77C\uC694.",
          "\uC544\uC774 \uC774\uB984 \uC606 \uCD9C\uC11D \u00B7 \uC9C0\uAC01 \u00B7 \uC870\uD1F4 \u00B7 \uACB0\uC11D \uC911 \uD558\uB098\uB97C \uB20C\uB7EC\uC694. \uB2E4\uC2DC \uB204\uB974\uBA74 \uC9C0\uC6CC\uC838\uC694.",
          "\uC13C\uD130 \uD0DC\uBE14\uB9BF\uC5D0\uC11C\uB294 '\uC544\uC774 \uCCB4\uD06C\uC778 \uD654\uBA74 \uC5F4\uAE30'\uB97C \uB204\uB974\uBA74 \uC544\uC774\uAC00 \uC790\uAE30 \uC5BC\uAD74\uC744 \uB20C\uB7EC \uC9C1\uC811 \uCD9C\uC11D\uD574\uC694."
        ], "attendance"],
        ["\uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD \uC815\uB9AC\uD558\uAE30", [
          "\uD504\uB85C\uADF8\uB7A8 \uCE74\uB4DC\uC758 '\uC2E0\uCCAD \uAD00\uB9AC'\uB97C \uB20C\uB7EC\uC694.",
          "\uC2E0\uCCAD\uD55C \uC544\uC774\uB97C \uC2B9\uC778 \u00B7 \uB300\uAE30 \u00B7 \uCDE8\uC18C\uB85C \uC815\uB9AC\uD574\uC694.",
          "\uD504\uB85C\uADF8\uB7A8\uC744 \uC0C8\uB85C \uC5F4\uAC70\uB098 \uACE0\uCE58\uB294 \uC77C\uC740 \uAD00\uB9AC\uC790\uC5D0\uAC8C \uC694\uCCAD\uD574\uC694."
        ], "programs"],
        ["\uACF5\uC9C0 \uC62C\uB9AC\uAE30", [
          "\uACF5\uC9C0 \uBA54\uB274\uC5D0\uC11C \uC885\uB958(\uC77C\uBC18 \u00B7 \uC911\uC694 \u00B7 \uD504\uB85C\uADF8\uB7A8 \u00B7 \uD589\uC0AC)\uB97C \uACE8\uB77C \uC368\uC694.",
          "'\uC911\uC694' \uACF5\uC9C0\uB294 \uBCF4\uD638\uC790 \uD648 \uD654\uBA74 \uB9E8 \uC704\uC5D0 \uACE0\uC815\uB3FC\uC694."
        ], "notices"],
        ["\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4 \u00B7 \uC0C1\uB2F4 \u00B7 \uC774\uC57C\uAE30\uBC29", [
          "\uC544\uC774 \uBA85\uB2E8: \uC544\uC774\uB97C \uBCF4\uACE0 '\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4'\uB97C \uC918\uC694. \uC544\uC774 \uB4F1\uB85D\uACFC \uCD08\uB300 \uCF54\uB4DC\uB294 \uAD00\uB9AC\uC790\uAC00 \uD574\uC694.",
          "\uC0C1\uB2F4 \uC2E0\uCCAD: \uC0C8 \uC2E0\uCCAD\uC744 \uD655\uC778\uD558\uACE0 \uC811\uC218 \u2192 \uC5F0\uB77D\uD568 \u2192 \uC644\uB8CC\uB85C \uBC14\uAFD4\uC694.",
          "\uBD80\uBAA8 \uC774\uC57C\uAE30\uBC29: \uBCF4\uD638\uC790 \uAE00\uC744 \uC77D\uACE0 \uD568\uAED8 \uB2F5\uD574\uC694.",
          "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C: \uC131\uACFC \uC9D1\uACC4\uC5D0\uC11C \uC544\uC774\uBCC4 \uD750\uB984\uC744 \uBD10\uC694."
        ], "children"]
      ]
    },
    parent: {
      label: "\uC815\uD68C\uC6D0",
      who: "parent",
      intro: "\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785\uD558\uBA74 \uC6B0\uB9AC \uC544\uC774 \uC18C\uC2DD\uC744 \uBC1B\uACE0 \uD504\uB85C\uADF8\uB7A8\uC744 \uC2E0\uCCAD\uD560 \uC218 \uC788\uC5B4\uC694.",
      stories: [
        ["\uBCF4\uD638\uC790", "\uC544\uC774\uAC00 \uC13C\uD130\uC5D0 \uC798 \uB3C4\uCC29\uD588\uB294\uC9C0 \uC54C\uACE0 \uC2F6\uC5B4\uC694", "\uD648 \uD654\uBA74 \uB9E8 \uC704\uC5D0 \uC624\uB298 \uB3C4\uCC29 \uC18C\uC2DD\uC774 \uB5A0\uC694."],
        ["\uBCF4\uD638\uC790", "\uC6B0\uB9AC \uC544\uC774\uC5D0\uAC8C \uB9DE\uB294 \uD504\uB85C\uADF8\uB7A8\uC744 \uC2E0\uCCAD\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uC218\uAC15\uC2E0\uCCAD\uC5D0\uC11C \uD3EC\uC2A4\uD130\uB97C \uBCF4\uACE0 \uBC14\uB85C \uC2E0\uCCAD\uD558\uACE0, \uACB0\uACFC\uB3C4 \uD655\uC778\uD574\uC694."],
        ["\uBCF4\uD638\uC790", "\uC9C0\uCE5C \uB0A0 \uB0B4 \uB9C8\uC74C\uB3C4 \uCC59\uAE30\uACE0 \uC2F6\uC5B4\uC694", "\uB9C8\uC74C \uB3CC\uBD04\uC5D0\uC11C \uC624\uB298 \uAE30\uBD84\uC744 \uACE0\uB974\uACE0 \uC228 \uACE0\uB974\uAE30\uB97C \uD574\uC694."],
        ["\uBCF4\uD638\uC790", "\uBE44\uC2B7\uD55C \uACE0\uBBFC\uC744 \uAC00\uC9C4 \uBD80\uBAA8\uC640 \uC774\uC57C\uAE30\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uC774\uC57C\uAE30\uBC29\uC5D0 \uB2C9\uB124\uC784\uC73C\uB85C \uAE00\uC744 \uC4F0\uACE0 \uACF5\uAC10\uC744 \uB098\uB220\uC694."]
      ],
      sections: [
        ["\uCC98\uC74C \uAC00\uC785\uD558\uAE30", [
          "\uCCAB \uD654\uBA74\uC5D0\uC11C '\uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785'\uC744 \uB20C\uB7EC\uC694.",
          "\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC, \uC774\uB984, \uC544\uC774\uB514, \uBE44\uBC00\uBC88\uD638\uB97C \uB123\uC5B4\uC694.",
          "\uC774\uBBF8 \uAC00\uC785\uD588\uB2E4\uBA74 \uB354\uBCF4\uAE30 \u2192 \uC544\uC774 \uC5F0\uACB0\uD558\uAE30\uC5D0\uC11C \uCF54\uB4DC\uB97C \uB123\uC5B4 \uB2E4\uB978 \uC544\uC774\uB3C4 \uC5F0\uACB0\uD574\uC694."
        ], "link"],
        ["\uD648 \uD654\uBA74 \uBCF4\uAE30", [
          "\uC624\uB298 \uC544\uC774\uAC00 \uC13C\uD130\uC5D0 \uB3C4\uCC29\uD588\uB294\uC9C0, \uACB0\uC11D\uC778\uC9C0 \uBC14\uB85C \uBCF4\uC5EC\uC694.",
          "\uC911\uC694 \uACF5\uC9C0\uC640 \uBAA8\uC9D1 \uC911\uC778 \uD504\uB85C\uADF8\uB7A8\uC774 \uC544\uB798\uC5D0 \uC774\uC5B4\uC838\uC694."
        ], "home"],
        ["\uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD\uD558\uAE30", [
          "\uC218\uAC15\uC2E0\uCCAD\uC5D0\uC11C \uD504\uB85C\uADF8\uB7A8 \uD3EC\uC2A4\uD130\uC640 \uB0A8\uC740 \uC790\uB9AC\uB97C \uD655\uC778\uD574\uC694.",
          "'\uC2E0\uCCAD\uD558\uAE30'\uB97C \uB204\uB974\uACE0 \uD55C \uBC88 \uB354 \uD655\uC778\uD574\uC694. \uC790\uB9AC\uAC00 \uC5C6\uC73C\uBA74 \uB300\uAE30 \uC2E0\uCCAD\uC774 \uB3FC\uC694.",
          "\uC120\uC0DD\uB2D8\uC774 \uC2B9\uC778\uD558\uBA74 '\uC2B9\uC778\uB410\uC5B4\uC694'\uB85C \uBC14\uB00C\uC5B4\uC694. \uCC38\uC5EC \uD6C4 \uB9CC\uC871\uB3C4\uB97C \uB20C\uB7EC \uC8FC\uC138\uC694."
        ], "pprograms"],
        ["\uB9C8\uC74C \uB3CC\uBD04 \u00B7 \uC591\uC721 \uB3C4\uC6C0", [
          "\uB9C8\uC74C \uB3CC\uBD04: \uC624\uB298 \uB9C8\uC74C \uB0A0\uC528\uB97C \uACE0\uB974\uACE0, \uC228 \uACE0\uB974\uAE30\uB97C \uB530\uB77C \uD574\uC694.",
          "\uC591\uC721 \uC0C1\uC2DD \uCE74\uB4DC: \uC18C\uD1B5\uBC95, \uCE6D\uCC2C\uBC95\uC744 \uC9E7\uAC8C \uC77D\uC5B4\uC694.",
          "\uC131\uC7A5 \uAD00\uCC30 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8: 3\uBD84\uC774\uBA74 \uB05D\uB098\uC694. \uB2F5\uD55C \uB0B4\uC6A9\uC740 \uC800\uC7A5\uB418\uC9C0 \uC54A\uC544\uC694.",
          "\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774: \uC6E9\uC2AC\uB7EC \uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C \uD480\uACE0 \uC9C0\uC6D0\uACC4\uD68D\uC744 \uB9CC\uB4E4\uC5B4\uC694."
        ], "mood"],
        ["\uC774\uC57C\uAE30\uBC29 \uC4F0\uAE30", [
          "\uC774\uC57C\uAE30\uBC29 \u2192 '\uC774\uC57C\uAE30 \uB098\uB204\uAE30'\uC5D0\uC11C \uC8FC\uC81C\uB97C \uACE8\uB77C \uAE00\uC744 \uC368\uC694.",
          "\uBCF4\uD638\uC790\uB294 \uB2C9\uB124\uC784\uC73C\uB85C \uBCF4\uC5EC\uC694. \uC544\uC774 \uC774\uB984, \uD559\uAD50, \uC0AC\uC9C4\uC740 \uBE7C\uACE0 \uC368 \uC8FC\uC138\uC694.",
          "\uBD88\uD3B8\uD55C \uAE00\uC740 '\uC2E0\uACE0'\uB97C \uB204\uB974\uBA74 \uC120\uC0DD\uB2D8\uC774 \uD655\uC778\uD574\uC694."
        ], "community"],
        ["\uC0C1\uB2F4 \uC2E0\uCCAD\uD558\uAE30", [
          "\uD648 \uC544\uB798 '\uC0C1\uB2F4 \uC2E0\uCCAD'\uC744 \uB20C\uB7EC\uC694.",
          "\uC8FC\uC81C\uC640 \uD3B8\uD55C \uC2DC\uAC04\uC744 \uC801\uC5B4 \uBCF4\uB0B4\uBA74 \uC120\uC0DD\uB2D8\uC774 \uC5F0\uB77D\uD574\uC694."
        ], "pconsult"]
      ]
    },
    kid: {
      label: "\uC544\uC774",
      who: "kid",
      intro: "\uD070 \uBC84\uD2BC\uACFC \uADF8\uB9BC\uC73C\uB85C \uB418\uC5B4 \uC788\uC5B4\uC694. \uAE00\uC774 \uC5B4\uB824\uC6B0\uBA74 '\uC77D\uC5B4\uC8FC\uAE30'\uB97C \uB204\uB974\uBA74 \uC18C\uB9AC\uB85C \uB4E4\uB824\uC918\uC694.",
      stories: [
        ["\uC544\uC774", "\uC13C\uD130\uC5D0 \uC624\uBA74 \uB0B4\uAC00 \uC9C1\uC811 \uCD9C\uC11D\uD558\uACE0 \uC2F6\uC5B4\uC694", "\uD0DC\uBE14\uB9BF\uC5D0\uC11C \uB0B4 \uC5BC\uAD74\uC744 \uB204\uB974\uBA74 \uCD9C\uC11D\uB3FC\uC694."],
        ["\uC544\uC774", "\uC624\uB298 \uD560 \uC77C\uC744 \uD558\uB098\uC529 \uD574\uB0B4\uACE0 \uC2F6\uC5B4\uC694", "\uD648 \uD654\uBA74\uC758 '\uC624\uB298 \uD560 \uC77C'\uC744 \uC704\uC5D0\uC11C\uBD80\uD130 \uCC28\uB840\uB85C \uB20C\uB7EC\uC694."],
        ["\uC544\uC774", "\uC798\uD558\uBA74 \uCE6D\uCC2C\uBC1B\uACE0 \uC2F6\uC5B4\uC694", "\uCD9C\uC11D, \uD559\uC2B5, \uB180\uC774, \uBBF8\uC158\uC744 \uD558\uBA74 \uC2A4\uD2F0\uCEE4\uAC00 \uBAA8\uC5EC\uC694."]
      ],
      sections: [
        ["\uC544\uC774 \uD654\uBA74 \uC5EC\uB294 \uBC95", [
          "\uC13C\uD130: \uC120\uC0DD\uB2D8 \uD654\uBA74 \u2192 \uCD9C\uACB0 \u2192 '\uC544\uC774 \uCCB4\uD06C\uC778 \uD654\uBA74 \uC5F4\uAE30'.",
          "\uC9D1: \uBCF4\uD638\uC790 \uD648 \uC544\uB798 '\uC544\uC774 \uD654\uBA74' \uBC84\uD2BC.",
          "\uC5B4\uB978 \uD654\uBA74\uC73C\uB85C \uB3CC\uC544\uAC08 \uB54C\uB294 \uC624\uB978\uCABD \uC704 '\uC5B4\uB978 \uBA54\uB274'\uB97C \uB20C\uB7EC\uC694."
        ], null],
        ["\uC624\uB298 \uD560 \uC77C", [
          "\uC13C\uD130\uC5D0 \uC654\uC5B4\uC694: \uB0B4 \uC5BC\uAD74\uC744 \uB20C\uB7EC \uCD9C\uC11D\uD574\uC694.",
          "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C: \uD560 \uC77C \uC21C\uC11C\uB97C \uC815\uD558\uACE0 \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uC694.",
          "\uC624\uB298\uC758 \uD559\uC2B5: \uC138 \uBB38\uC81C\uB97C \uD480\uC5B4\uC694. \uD2C0\uB824\uB3C4 \uD78C\uD2B8\uAC00 \uB098\uC640\uC694.",
          "\uB180\uC774\uD130: \uAC19\uC740 \uBAA8\uC591 \uCE74\uB4DC\uB97C \uCC3E\uC544\uC694. \uC2DC\uAC04 \uC81C\uD55C\uC774 \uC5C6\uC5B4\uC694.",
          "\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4: 10\uAC1C\uB97C \uBAA8\uC73C\uBA74 \uC120\uC0DD\uB2D8\uC774 \uC120\uBB3C\uC744 \uC918\uC694."
        ], null]
      ]
    },
    ss: {
      label: "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C",
      intro: "\uC21C\uC11C\uB97C \uC815\uD558\uACE0, \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uACE0, \uC57D\uC18D\uC744 \uC9C0\uD0A4\uB294 \uC5F0\uC2B5\uC774\uC5D0\uC694. \uC544\uC774\uAC00 \uD558\uACE0, \uBCF4\uD638\uC790\uAC00 \uB3C4\uC7A5\uC744 \uCC0D\uACE0, \uC120\uC0DD\uB2D8\uC774 \uD750\uB984\uC744 \uBD10\uC694.",
      stories: [
        ["\uC544\uC774", "\uC624\uB298 \uD560 \uC77C\uC744 \uB0B4\uAC00 \uC815\uD55C \uC21C\uC11C\uB300\uB85C \uD558\uACE0 \uC2F6\uC5B4\uC694", "\uBBF8\uC158 \uD654\uBA74\uC5D0\uC11C \uD560 \uC77C\uC744 \uD558\uB098\uC529 \uB20C\uB7EC \uC21C\uC11C\uB97C \uC815\uD574\uC694."],
        ["\uC544\uC774", "\uC815\uD574\uC9C4 \uC2DC\uAC04 \uC548\uC5D0 \uB05D\uB0B4 \uBCF4\uACE0 \uC2F6\uC5B4\uC694", "'\uC2DC\uC791\uD558\uAE30'\uB97C \uB204\uB974\uBA74 \uB0A8\uC740 \uC2DC\uAC04\uC774 \uBCF4\uC5EC\uC694. \uB118\uC5B4\uB3C4 \uB05D\uAE4C\uC9C0 \uD558\uBA74 \uB3FC\uC694."],
        ["\uBCF4\uD638\uC790", "\uC544\uC774\uAC00 \uD574\uB0B8 \uC77C\uC744 \uBC14\uB85C \uCE6D\uCC2C\uD574 \uC8FC\uACE0 \uC2F6\uC5B4\uC694", "\uC624\uB298\uC758 \uB3C4\uC7A5\uC5D0\uC11C \uD574\uB0B8 \uC77C\uB9C8\uB2E4 '\uB3C4\uC7A5 \uCF85'\uC744 \uCC0D\uC5B4\uC694."],
        ["\uC120\uC0DD\uB2D8", "\uC544\uC774\uB9C8\uB2E4 \uC5BC\uB9C8\uB098 \uB298\uC5C8\uB294\uC9C0 \uBCF4\uACE0 \uC2F6\uC5B4\uC694", "\uC131\uACFC \uC9D1\uACC4\uC5D0\uC11C \uC644\uB8CC\uC728, \uC2DC\uAC04 \uC548 \uBE44\uC728, \uC57D\uC18D \uC9C0\uD0A8 \uBE44\uC728\uC744 7\uC77C \uD750\uB984\uC73C\uB85C \uBD10\uC694."]
      ],
      sections: [
        ["\uC544\uC774: \uBBF8\uC158 \uD558\uAE30", [
          "\uC544\uC774 \uD654\uBA74 \uC544\uB798 '\uBBF8\uC158'\uC744 \uB20C\uB7EC\uC694.",
          "\u2460 \uC21C\uC11C \uC815\uD558\uAE30: \uBA3C\uC800 \uD560 \uC77C\uBD80\uD130 \uD558\uB098\uC529 \uB20C\uB7EC\uC694. \uB2E4 \uACE0\uB974\uBA74 '\uC774 \uC21C\uC11C\uB85C \uD560\uB798\uC694'. \uB2E4\uC2DC \uD558\uACE0 \uC2F6\uC73C\uBA74 '\uB2E4\uC2DC \uC815\uD558\uAE30'.",
          "\u2461 \uC57D\uC18D \uACE0\uB974\uAE30: \uC624\uB298 \uC9C0\uD0AC \uC57D\uC18D\uC744 \uD558\uB098 \uACE8\uB77C\uC694.",
          "\u2462 \uD574\uB0B4\uAE30: '\uC2DC\uC791\uD558\uAE30' \u2192 \uD560 \uC77C\uC744 \uD558\uACE0 \u2192 '\uB2E4 \uD588\uC5B4\uC694!'. \uB2E4\uC74C \uD560 \uC77C\uB85C \uB118\uC5B4\uAC00\uC694.",
          "\uBAA8\uB450 \uB05D\uB0B4\uBA74 \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4\uB97C \uBC1B\uC544\uC694."
        ], null],
        ["\uBCF4\uD638\uC790: \uC624\uB298\uC758 \uB3C4\uC7A5 \uCC0D\uAE30", [
          "\uD648\uC758 '\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C' \uCE78\uC774\uB098 \uC218\uAC15\uC2E0\uCCAD \uB9E8 \uC704 \uCE74\uB4DC\uC5D0\uC11C '\uC624\uB298\uC758 \uB3C4\uC7A5 \uCC0D\uAE30'\uB97C \uB20C\uB7EC\uC694.",
          "\uC544\uC774\uAC00 \uB05D\uB0B8 \uC77C\uB9C8\uB2E4 \uAC78\uB9B0 \uC2DC\uAC04\uACFC '\uC2DC\uAC04 \uC548\uC5D0'\uAC00 \uBCF4\uC5EC\uC694. '\uB3C4\uC7A5 \uCF85'\uC744 \uB20C\uB7EC \uCE6D\uCC2C\uD574\uC694.",
          "\uC624\uB298\uC758 \uC57D\uC18D\uC744 \uC9C0\uCF30\uC73C\uBA74 '\uC57D\uC18D \uC9C0\uCF30\uC5B4\uC694', \uC544\uB2C8\uBA74 '\uB2E4\uC74C\uC5D0 \uB2E4\uC2DC \uD574\uC694'\uB97C \uB20C\uB7EC\uC694.",
          "\uC774\uBC88 \uC8FC \uB3C4\uC7A5\uD310\uC5D0\uC11C \uC77C\uC8FC\uC77C \uD750\uB984\uC744 \uBD10\uC694. \uACB0\uACFC\uBCF4\uB2E4 \uC2A4\uC2A4\uB85C \uD574 \uBCF8 \uAC83\uC744 \uCE6D\uCC2C\uD574 \uC8FC\uC138\uC694."
        ], "stamp"],
        ["\uC120\uC0DD\uB2D8: \uC131\uACFC \uC9D1\uACC4 \u00B7 \uBBF8\uC158 \uAD00\uB9AC", [
          "\uD504\uB85C\uADF8\uB7A8 \uB9E8 \uC704 '\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C' \uCE74\uB4DC \u2192 '\uC131\uACFC \uC9D1\uACC4 \u00B7 \uBBF8\uC158 \uAD00\uB9AC'.",
          "\uC704\uCABD \uC22B\uC790: \uCC38\uC5EC \uC544\uC774, \uBBF8\uC158 \uC644\uB8CC\uC728, \uC2DC\uAC04 \uC548 \uBE44\uC728, \uC57D\uC18D \uC9C0\uD0A8 \uBE44\uC728, \uC21C\uC11C \uC815\uD55C \uB0A0, \uB3C4\uC7A5 \uC218.",
          "\uB9C9\uB300\uADF8\uB798\uD504\uB85C \uCD5C\uADFC 7\uC77C \uD750\uB984\uC744, \uD45C\uB85C \uC544\uC774\uBCC4 \uC131\uACFC\uB97C \uBD10\uC694. '\uC5F4\uAE30'\uB97C \uB204\uB974\uBA74 \uADF8 \uC544\uC774 \uBBF8\uC158 \uD654\uBA74\uC774 \uC5F4\uB824\uC694.",
          "'\uBBF8\uC158 \uCD94\uAC00'\uB85C \uD560 \uC77C\uACFC \uBAA9\uD45C \uC2DC\uAC04\uC744 \uB123\uACE0, '\uBE7C\uAE30'\uB85C \uC9C0\uC6CC\uC694. \uBBF8\uC158\uC740 \uCD5C\uB300 6\uAC1C\uC608\uC694."
        ], "seuseuro"]
      ]
    }
  };
  var MAN_PERM = [
    ["\uCD9C\uACB0 \uAE30\uB85D \u00B7 \uC544\uC774 \uCCB4\uD06C\uC778", 1, 1, 0],
    ["\uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD \uC2B9\uC778 \u00B7 \uB300\uAE30 \u00B7 \uCDE8\uC18C", 1, 1, 0],
    ["\uACF5\uC9C0 \uC4F0\uAE30", 1, 1, 0],
    ["\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4 \u00B7 \uC0C1\uB2F4 \uCC98\uB9AC", 1, 1, 0],
    ["\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C \uC131\uACFC \uBCF4\uAE30", 1, 1, 0],
    ["\uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30 \u00B7 \uACE0\uCE58\uAE30 \u00B7 \uB9C8\uAC10", 1, 0, 0],
    ["\uC544\uC774 \uB4F1\uB85D \u00B7 \uCD08\uB300 \uCF54\uB4DC", 1, 0, 0],
    ["\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C \uBBF8\uC158 \uCD94\uAC00 \u00B7 \uBE7C\uAE30", 1, 0, 0],
    ["\uBCF4\uACE0\uC11C \u00B7 \uC2E4\uC801 \uB0B4\uB824\uBC1B\uAE30", 1, 0, 0],
    ["\uC2E0\uACE0 \uD655\uC778", 1, 0, 0],
    ["\uACC4\uC815 \uAD00\uB9AC \u00B7 \uBC31\uC5C5", 1, 0, 0],
    ["\uC218\uAC15\uC2E0\uCCAD \u00B7 \uC624\uB298\uC758 \uB3C4\uC7A5 \u00B7 \uC774\uC57C\uAE30\uBC29 \uAE00\uC4F0\uAE30", 0, 0, 1]
  ];
  var MAN_FAQ = [
    ["\uBE44\uBC00\uBC88\uD638\uB97C \uC78A\uC5C8\uC5B4\uC694.", "\uC544\uC774\uB514\uB294 \uAD00\uB9AC\uC790\uAC00 \uB9CC\uB4E4\uC5B4 \uC918\uC694. \uC13C\uD130 \uC120\uC0DD\uB2D8\uAED8 \uB9D0\uD558\uBA74 \uACC4\uC815 \uAD00\uB9AC\uC5D0\uC11C \uB2E4\uC2DC \uC815\uD574 \uC918\uC694."],
    ["\uAD00\uB9AC\uC790 \uBA54\uB274\uAC00 \uC548 \uBCF4\uC5EC\uC694.", "\uC120\uC0DD\uB2D8 \uACC4\uC815\uC5D0\uB294 \uBCF4\uACE0\uC11C, \uACC4\uC815 \uAD00\uB9AC, \uC2E0\uACE0 \uD655\uC778\uC774 \uC5C6\uC5B4\uC694. \uAD00\uB9AC\uC790 \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uAC70\uB098, \uAD00\uB9AC\uC790\uC5D0\uAC8C \uC5ED\uD560\uC744 \uBC14\uAFD4 \uB2EC\uB77C\uACE0 \uD558\uC138\uC694."],
    ["\uD734\uB300\uD3F0\uC5D0\uC11C \uC571\uCC98\uB7FC \uC4F0\uACE0 \uC2F6\uC5B4\uC694.", "\uB354\uBCF4\uAE30 \u2192 \uC571 \uC124\uCE58 \uC548\uB0B4\uB97C \uB530\uB77C \uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\uD558\uBA74 \uC8FC\uC18C\uCC3D \uC5C6\uC774 \uC5F4\uB824\uC694."]
  ];
  function manualScreen() {
    const u = S.st?.user;
    const def = !u ? "flow" : isAdmin() ? "admin" : isStaff() ? "teacher" : "parent";
    const ui = S.ui.man ||= { tab: def };
    const t = MANUAL[ui.tab];
    const mine = (who) => u && (who === "admin" ? isAdmin() : who === "center" ? isStaff() : who === "parent" ? !isStaff() : false);
    const tabs = `<div class="chips man-tabs">${Object.entries(MANUAL).map(([k, v]) => `<button data-act="manTab" data-arg="${k}" aria-pressed="${ui.tab === k}">${v.label}</button>`).join("")}</div>`;
    if (ui.tab === "flow") {
      const role = (cls, icon, name, items, tab) => `<button class="man-role ${cls}" data-act="manTab" data-arg="${tab}"><span class="t-ico">${ic(icon)}</span><b>${name}</b><ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul><span class="small">\uC790\uC138\uD788 \uBCF4\uAE30 \u203A</span></button>`;
      return `${tabs}<p>${MANUAL.flow.intro}</p>
      <div class="man-flow">
        ${role("a", "key", "\uAD00\uB9AC\uC790", ["\uACC4\uC815 \u00B7 \uC544\uC774 \uB4F1\uB85D", "\uD504\uB85C\uADF8\uB7A8 \uAC1C\uC124", "\uBCF4\uACE0\uC11C \u00B7 \uBC31\uC5C5"], "admin")}
        <div class="man-arrow" aria-hidden="true"><span>\uACC4\uC815 \u00B7 \uBA85\uB2E8</span>\u2192</div>
        ${role("c", "check", "\uC120\uC0DD\uB2D8", ["\uCD9C\uACB0 \uAE30\uB85D", "\uC2E0\uCCAD \uC815\uB9AC \u00B7 \uACF5\uC9C0", "\uCE6D\uCC2C \u00B7 \uC0C1\uB2F4"], "teacher")}
        <div class="man-arrow" aria-hidden="true"><span>\uCD9C\uC11D \uC18C\uC2DD<br>\uACF5\uC9C0 \u00B7 \uC2B9\uC778</span>\u2192</div>
        ${role("p", "heart", "\uC815\uD68C\uC6D0", ["\uB3C4\uCC29 \uC18C\uC2DD \uBC1B\uAE30", "\uC218\uAC15\uC2E0\uCCAD", "\uB3C4\uC7A5 \uCC0D\uAE30"], "parent")}
        <div class="man-arrow" aria-hidden="true"><span>\uCE6D\uCC2C \uB3C4\uC7A5</span>\u2192</div>
        ${role("k", "star", "\uC544\uC774", ["\uB0B4\uAC00 \uCD9C\uC11D", "\uBBF8\uC158 \u00B7 \uD559\uC2B5", "\uC2A4\uD2F0\uCEE4 \uBAA8\uC73C\uAE30"], "kid")}
      </div>
      <div class="card"><h3>\uB204\uAC00 \uBB34\uC5C7\uC744 \uD560 \uC218 \uC788\uB098\uC694?</h3><div class="tbl-wrap"><table class="man-perm"><thead><tr><th>\uD560 \uC77C</th><th>\uAD00\uB9AC\uC790</th><th>\uC120\uC0DD\uB2D8</th><th>\uC815\uD68C\uC6D0</th></tr></thead><tbody>
        ${MAN_PERM.map(([t, a, c, pp]) => `<tr><td>${t}</td>${[a, c, pp].map((v) => `<td class="${v ? "y" : "n"}">${v ? "\u25CF" : "\u2013"}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div><p class="muted small">\u25CF \uD560 \uC218 \uC788\uC5B4\uC694 \u00B7 \u2013 \uBA54\uB274\uAC00 \uBCF4\uC774\uC9C0 \uC54A\uC544\uC694</p></div>
      <div class="card"><h3>\uCC98\uC74C \uC2DC\uC791\uD558\uB294 \uC21C\uC11C</h3><ol class="man-steps">
        <li><b>\uAD00\uB9AC\uC790</b>\uAC00 \uCC98\uC74C \uC124\uC815\uC5D0\uC11C \uC13C\uD130 \uAD00\uB9AC\uC790 \uACC4\uC815\uC744 \uB9CC\uB4E4\uC5B4\uC694.</li>
        <li><b>\uAD00\uB9AC\uC790</b>\uAC00 \uC120\uC0DD\uB2D8 \uACC4\uC815\uACFC \uC544\uC774 \uBA85\uB2E8\uC744 \uB9CC\uB4E4\uACE0, \uC544\uC774\uB9C8\uB2E4 \uCD08\uB300 \uCF54\uB4DC\uB97C \uBC1B\uC544\uC694.</li>
        <li><b>\uC120\uC0DD\uB2D8</b>\uC740 \uBC1B\uC740 \uACC4\uC815\uC73C\uB85C \uB85C\uADF8\uC778\uD574 \uCD9C\uACB0\uACFC \uC218\uC5C5\uC744 \uB9E1\uC544\uC694.</li>
        <li><b>\uBCF4\uD638\uC790</b>\uAC00 \uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785\uD574 \uC544\uC774\uC640 \uC5F0\uACB0\uB3FC\uC694.</li>
        <li><b>\uC544\uC774</b>\uB294 \uC13C\uD130 \uD0DC\uBE14\uB9BF\uC774\uB098 \uC9D1\uC5D0\uC11C \uC544\uC774 \uD654\uBA74\uC744 \uC5F4\uC5B4 \uC368\uC694.</li>
      </ol></div>
      <div class="card"><h3>\uC790\uC8FC \uBB3B\uB294 \uC9C8\uBB38</h3>${MAN_FAQ.map(([q, a]) => `<details class="man-faq"><summary>${q}</summary><p class="muted small">${a}</p></details>`).join("")}</div>`;
    }
    const stories = t.stories.length ? `<div class="card"><h3>\uC720\uC800 \uC2A4\uD1A0\uB9AC</h3><p class="muted small">"\uB204\uAC00, \uBB34\uC5C7\uC744 \uD558\uACE0 \uC2F6\uACE0, \uC571\uC5D0\uC11C \uC5B4\uB5BB\uAC8C \uD558\uB294\uC9C0"\uB97C \uC815\uB9AC\uD588\uC5B4\uC694.</p>
      <div class="man-stories">${t.stories.map(([who, want, how]) => `<div class="man-story"><span class="chip acc">${who}</span><p><b>${want}</b></p><p class="small">\u2192 ${how}</p></div>`).join("")}</div></div>` : "";
    const secs = t.sections.map(([title, steps, href], i) => `<details class="card man-sec" ${i === 0 ? "open" : ""}><summary><span class="man-n">${i + 1}</span>${title}</summary>
      <ol class="man-steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
      ${href && mine(t.who || (href === "stamp" ? "parent" : "center")) ? `<a class="btn ghost" href="#/${href}">\uBC14\uB85C \uAC00\uAE30</a>` : ""}</details>`).join("");
    return `${tabs}<p>${t.intro}</p>${stories}<h3 class="sub">\uB530\uB77C \uD558\uAE30</h3>${secs}`;
  }
  var MAN_ACTIONS = {
    manTab(a) {
      (S.ui.man ||= {}).tab = a;
      render(true);
    }
  };

  // links.js \u2014 \uD558\uB791 \uAD00\uB828 \uC0AC\uC774\uD2B8 \uBAA8\uC74C
  var HARANG_LINKS = [
    ["\uD568\uAED8\uD558\uB791 \uC0AC\uD68C\uC801\uD611\uB3D9\uC870\uD569", [
      ["web", "\uD648\uD398\uC774\uC9C0", "\uD568\uAED8\uD558\uB791 \uC0AC\uD68C\uC801\uD611\uB3D9\uC870\uD569", "www.withharang.co.kr", "https://www.withharang.co.kr"],
      ["blog", "\uBE14\uB85C\uADF8", "\uD568\uAED8\uD558\uB791 \uBE14\uB85C\uADF8", "\uC13C\uD130 \uC18C\uC2DD\uACFC \uD65C\uB3D9 \uAE30\uB85D", "https://blog.naver.com/with_harang2023"],
      ["insta", "\uC778\uC2A4\uD0C0\uADF8\uB7A8", "\uD568\uAED8\uD558\uB791 \uC778\uC2A4\uD0C0\uADF8\uB7A8", "@with_harang2023", "https://www.instagram.com/with_harang2023"]
    ]],
    ["\uB290\uB9B0\uD559\uC2B5\uC790\uBD80\uBAA8\uD68C \uD558\uB791", [
      ["cafe", "\uCE74\uD398", "\uD558\uB791\uCE74\uD398", "\uBD80\uBAA8 \uBAA8\uC784 \u00B7 \uC815\uBCF4 \uB098\uB214", "https://cafe.naver.com/guroharang"],
      ["insta", "\uC778\uC2A4\uD0C0\uADF8\uB7A8", "\uD558\uB791 \uC778\uC2A4\uD0C0\uADF8\uB7A8", "@network_harang", "https://www.instagram.com/network_harang/"]
    ]],
    ["\uD568\uAED8\uD558\uB791 \uC11C\uD3EC\uD130\uC988", [
      ["insta", "\uC778\uC2A4\uD0C0\uADF8\uB7A8", "\uC11C\uD3EC\uD130\uC988 \uC778\uC2A4\uD0C0\uADF8\uB7A8", "@slowbloom.log", "https://www.instagram.com/slowbloom.log"],
      ["talk", "\uC624\uD508\uCC44\uD305", "\uCE74\uCE74\uC624\uD1A1 \uC624\uD508\uCC44\uD305", "\uC11C\uD3EC\uD130\uC988\uC640 \uBC14\uB85C \uC774\uC57C\uAE30", "https://open.kakao.com/o/gI95sxui"]
    ]]
  ];
  var linkCard = ([k, tag, name, sub, url]) => `<a class="hl-card" href="${url}" target="_blank" rel="noopener noreferrer"><span class="hl-tag hl-${k}">${tag}</span><span class="grow"><b>${name}</b><small>${sub}</small></span><span class="chev" aria-hidden="true">\u2197</span></a>`;
  function linksScreen() {
    return `<p class="muted small">\uB204\uB974\uBA74 \uC0C8 \uCC3D\uC73C\uB85C \uC5F4\uB824\uC694.</p>` + HARANG_LINKS.map(([g, items]) => `<h3 class="sub">${g}</h3><div class="hl-grid">${items.map(linkCard).join("")}</div>`).join("");
  }
  var linksStrip = () => `<div class="section-head"><h2>\uD558\uB791 \uC18C\uC2DD \uB354 \uBCF4\uAE30</h2><a href="#/links">\uBAA8\uB450 \uBCF4\uAE30</a></div>
    <div class="hl-grid">${[HARANG_LINKS[0][1][0], HARANG_LINKS[1][1][0], HARANG_LINKS[0][1][2], HARANG_LINKS[2][1][1]].map(linkCard).join("")}</div>`;

  // app.js
  var $ = (id) => document.getElementById(id);
  var AVATARS = ["\u{1F430}", "\u{1F43B}", "\u{1F431}", "\u{1F436}", "\u{1F43C}", "\u{1F98A}", "\u{1F428}", "\u{1F425}", "\u{1F42F}", "\u{1F438}", "\u{1F427}", "\u{1F981}"];
  var STATUSES = ["\uCD9C\uC11D", "\uC9C0\uAC01", "\uC870\uD1F4", "\uACB0\uC11D"];
  var ENROLL_LABEL = { pending: "\uD655\uC778 \uC911", approved: "\uC2B9\uC778", waitlist: "\uB300\uAE30", cancelled: "\uCDE8\uC18C" };
  var S = {
    st: null,
    // /api/state
    ui: {},
    // \uD654\uBA74\uBCC4 \uC5F4\uB9BC/\uB2EB\uD798 \uC0C1\uD0DC
    kid: {},
    // \uC544\uC774 \uD654\uBA74 \uC0C1\uD0DC
    parent: { mood: null, breathing: false, tip: 0, check: {}, showResult: false, confirm: null }
  };
  var isStaff = () => ["admin", "teacher"].includes(S.st?.user?.role);
  var isAdmin = () => S.st?.user?.role === "admin";
  var PERM_LIST = [
    ["attendance", "\uCD9C\uACB0", "\uCD9C\uC11D \uAE30\uB85D, \uC0AC\uC720 \uC801\uAE30"],
    ["programs", "\uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD \uAD00\uB9AC", "\uC2E0\uCCAD \uC2B9\uC778\u00B7\uB300\uAE30\u00B7\uCDE8\uC18C"],
    ["progEdit", "\uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30\u00B7\uACE0\uCE58\uAE30", "\uC0C8 \uD504\uB85C\uADF8\uB7A8, \uD3EC\uC2A4\uD130, \uBAA8\uC9D1 \uB9C8\uAC10"],
    ["notices", "\uACF5\uC9C0", "\uACF5\uC9C0 \uBCF4\uAE30\uC640 \uC4F0\uAE30"],
    ["children", "\uC544\uC774 \uBA85\uB2E8", "\uC544\uC774 \uBCF4\uAE30, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4"],
    ["kid", "\uC544\uC774 \uCCB4\uD06C\uC778 \uD654\uBA74", "\uD0DC\uBE14\uB9BF\uC5D0\uC11C \uC544\uC774\uAC00 \uC9C1\uC811 \uCD9C\uC11D"],
    ["seuseuro", "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C", "\uC131\uACFC \uC9D1\uACC4 \uBCF4\uAE30"],
    ["consults", "\uC0C1\uB2F4 \uC2E0\uCCAD", "\uBCF4\uD638\uC790 \uC0C1\uB2F4 \uC694\uCCAD \uCC98\uB9AC"],
    ["community", "\uBD80\uBAA8 \uC774\uC57C\uAE30\uBC29", "\uBCF4\uD638\uC790 \uAE00 \uBCF4\uAE30\uC640 \uAD00\uB9AC"],
    ["guide", "\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774", "\uC6E9\uC2AC\uB7EC \uC810\uC218 \uD480\uC774, \uC9C0\uC6D0\uACC4\uD68D"],
    ["report", "\uBCF4\uACE0\uC11C\u00B7\uC2E4\uC801", "\uC2E4\uC778\uC6D0, \uC5F0\uC778\uC6D0, \uC5D1\uC140 \uB0B4\uB824\uBC1B\uAE30"]
  ];
  var PERM_DEFAULT = ["attendance", "programs", "notices", "children", "kid", "seuseuro", "consults", "community", "guide"];
  var PERM_OF = { attendance: "attendance", programs: "programs", notices: "notices", report: "report", children: "children", kid: "kid", seuseuro: "seuseuro", consults: "consults", community: "community", post: "community", guide: "guide" };
  var permsOf = (u) => u.role === "admin" ? PERM_LIST.map(([k]) => k) : Array.isArray(u.perms) ? u.perms : PERM_DEFAULT;
  var can = (k) => isAdmin() || isStaff() && permsOf(S.st.user).includes(k);
  var firstAllowed = () => ["attendance", "programs", "notices", "report"].find((k) => can(PERM_OF[k])) || "more";
  var guide = createGuide({ isStaff, render: (top) => render(top), toast });
  var toastTimer;
  var breathTimer;
  var renderSeq = 0;
  function toast(t) {
    const el = $("toast");
    el.textContent = t;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }
  function speak(t) {
    try {
      if (!("speechSynthesis" in window)) throw 0;
      const u = new SpeechSynthesisUtterance(t);
      u.lang = "ko-KR";
      u.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch {
      toast("\uC774 \uAE30\uAE30\uC5D0\uC11C\uB294 \uC77D\uC5B4\uC8FC\uAE30\uB97C \uC4F8 \uC218 \uC5C6\uC5B4\uC694");
    }
  }
  var speakBtn = (t) => `<button class="speak" data-act="speak" data-arg="${esc(t)}">${ic("speaker")}\uC77D\uC5B4\uC8FC\uAE30</button>`;
  var empty = (t) => `<div class="card muted center-text">${t}</div>`;
  var route = () => {
    const [name = "", ...args] = location.hash.replace(/^#\/?/, "").split("/");
    return { name, args };
  };
  var go = (r) => {
    if (location.hash === "#/" + r) render(true);
    else location.hash = "#/" + r;
  };
  window.addEventListener("hashchange", () => render(true));
  var NAV = {
    center: [["attendance", "\uCD9C\uACB0", "check"], ["programs", "\uD504\uB85C\uADF8\uB7A8", "calendar"], ["notices", "\uACF5\uC9C0", "bell"], ["more", "\uB354\uBCF4\uAE30", "menu"]],
    admin: [["attendance", "\uCD9C\uACB0", "check"], ["programs", "\uD504\uB85C\uADF8\uB7A8", "calendar"], ["notices", "\uACF5\uC9C0", "bell"], ["report", "\uBCF4\uACE0\uC11C", "chart"], ["more", "\uB354\uBCF4\uAE30", "menu"]],
    parent: [["home", "\uD648", "home"], ["pprograms", "\uC218\uAC15\uC2E0\uCCAD", "calendar"], ["mood", "\uB9C8\uC74C \uB3CC\uBD04", "heart"], ["community", "\uC774\uC57C\uAE30\uBC29", "chat"], ["more", "\uB354\uBCF4\uAE30", "menu"]],
    kid: [["home", "\uD648", "home"], ["mission", "\uBBF8\uC158", "flag"], ["learn", "\uD559\uC2B5", "book"], ["play", "\uB180\uC774", "ball"], ["stickers", "\uC2A4\uD2F0\uCEE4", "star"]]
  };
  var TITLES = {
    attendance: "\uCD9C\uACB0",
    programs: "\uD504\uB85C\uADF8\uB7A8",
    notices: "\uACF5\uC9C0",
    report: "\uBCF4\uACE0\uC11C",
    more: "\uB354\uBCF4\uAE30",
    children: "\uC544\uC774 \uBA85\uB2E8",
    consults: "\uC0C1\uB2F4 \uC2E0\uCCAD",
    moderation: "\uC2E0\uACE0 \uD655\uC778",
    accounts: "\uACC4\uC815 \uAD00\uB9AC",
    community: "\uBD80\uBAA8 \uC774\uC57C\uAE30\uBC29",
    post: "\uC774\uC57C\uAE30",
    guide: "\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774",
    me: "\uB0B4 \uC815\uBCF4",
    home: "",
    pprograms: "\uC218\uAC15\uC2E0\uCCAD",
    mood: "\uB9C8\uC74C \uB3CC\uBD04",
    tips: "\uC591\uC721 \uC0C1\uC2DD \uCE74\uB4DC",
    check: "\uC131\uC7A5 \uAD00\uCC30 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8",
    link: "\uC544\uC774 \uC5F0\uACB0\uD558\uAE30",
    privacy: "\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68",
    terms: "\uC774\uC6A9\uC57D\uAD00",
    install: "\uC571 \uC124\uCE58 \uC548\uB0B4",
    seuseuro: "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C",
    stamp: "\uC624\uB298\uC758 \uB3C4\uC7A5",
    manual: "\uC0AC\uC6A9 \uC548\uB0B4",
    links: "\uD558\uB791 \uB9C1\uD06C \uBAA8\uC74C"
  };
  var BACK = { seuseuro: "programs", stamp: "pprograms", children: "more", consults: "more", moderation: "more", accounts: "more", me: "more", post: "community", tips: "more", check: "more", link: "more", guide: "more" };
  var PAGE = {
    attendance: ["check", "\uC13C\uD130 \uC6B4\uC601", "\uC624\uB298 \uB204\uAC00 \uC654\uB294\uC9C0 \uD655\uC778\uD558\uACE0 \uAE30\uB85D\uD574\uC694."],
    programs: ["calendar", "\uC13C\uD130 \uC6B4\uC601", "\uD504\uB85C\uADF8\uB7A8\uC744 \uB9CC\uB4E4\uACE0 \uC2E0\uCCAD\uC744 \uAD00\uB9AC\uD574\uC694."],
    notices: ["bell", "\uC54C\uB9BC\uB9C8\uB2F9", "\uC13C\uD130 \uC18C\uC2DD\uC744 \uD55C\uACF3\uC5D0 \uBAA8\uC558\uC5B4\uC694."],
    report: ["chart", "\uC13C\uD130 \uC6B4\uC601", "\uAE30\uB85D\uC5D0\uC11C \uC2E4\uC801\uC774 \uC790\uB3D9\uC73C\uB85C \uACC4\uC0B0\uB3FC\uC694."],
    pprograms: ["calendar", "\uD568\uAED8\uD558\uB791 \uD504\uB85C\uADF8\uB7A8", "\uC6B0\uB9AC \uC544\uC774\uC5D0\uAC8C \uB9DE\uB294 \uD504\uB85C\uADF8\uB7A8\uC744 \uC2E0\uCCAD\uD574\uC694."],
    mood: ["heart", "\uBCF4\uD638\uC790 \uC27C\uD130", "\uB0B4 \uB9C8\uC74C\uB3C4 \uB3CC\uBD10 \uC8FC\uC138\uC694."],
    tips: ["cards", "\uC591\uC721 \uB3C4\uC6C0", "\uC9E7\uAC8C \uC77D\uACE0 \uBC14\uB85C \uC368 \uBCF4\uB294 \uC774\uC57C\uAE30\uC608\uC694."],
    community: ["chat", "\uB3C4\uC6C0 \uB098\uB204\uAE30", "\uBE44\uC2B7\uD55C \uAE38\uC744 \uAC77\uB294 \uBCF4\uD638\uC790\uC640 \uC774\uC57C\uAE30\uD574\uC694."],
    check: ["clip", "\uC591\uC721 \uB3C4\uC6C0", "\uC0DD\uD65C \uC18D \uBAA8\uC2B5\uC744 \uC0B4\uD3B4\uBD10\uC694."],
    guide: ["compass", "\uAC80\uC0AC \uACB0\uACFC", "\uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C \uD480\uC5B4 \uB4DC\uB824\uC694."],
    pconsult: ["talk", "\uC0C1\uB2F4", "\uC120\uC0DD\uB2D8\uACFC \uC774\uC57C\uAE30\uD558\uACE0 \uC2F6\uC744 \uB54C \uC2E0\uCCAD\uD574\uC694."],
    seuseuro: ["chart", "\uD568\uAED8\uD558\uB791 \uD504\uB85C\uADF8\uB7A8", "\uC21C\uC11C\uB97C \uC815\uD558\uACE0, \uC2DC\uAC04 \uC548\uC5D0 \uD574\uB0B4\uACE0, \uC57D\uC18D\uC744 \uC9C0\uD0A4\uB294 \uC5F0\uC2B5 \u00B7 \uC131\uACFC \uC9D1\uACC4"],
    stamp: ["star", "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C", "\uC544\uC774\uAC00 \uD574\uB0B8 \uC77C\uC5D0 \uCE6D\uCC2C \uB3C4\uC7A5\uC744 \uCC0D\uC5B4 \uC8FC\uC138\uC694."],
    manual: ["book", "\uC0AC\uC6A9\uC790 \uB9E4\uB274\uC5BC", "\uC5ED\uD560\uBCC4 \uC720\uC800 \uC2A4\uD1A0\uB9AC\uC640 \uB530\uB77C \uD558\uAE30 \uC21C\uC11C\uC608\uC694."],
    links: ["link", "\uD568\uAED8\uD558\uB791 \u00B7 \uD558\uB791", "\uD648\uD398\uC774\uC9C0, \uCE74\uD398, \uBE14\uB85C\uADF8, \uC778\uC2A4\uD0C0\uADF8\uB7A8, \uC11C\uD3EC\uD130\uC988\uB97C \uD55C\uACF3\uC5D0 \uBAA8\uC558\uC5B4\uC694."]
  };
  var pageHead = (name, title, back) => {
    const [icon, kicker, desc] = PAGE[name] || [];
    return `<div class="page-head">
    ${back ? `<a class="icon-btn" href="#/${back}" aria-label="\uB4A4\uB85C">${ic("back")}</a>` : ""}
    ${kicker ? `<span class="kicker">${ic(icon)}${kicker}</span>` : ""}
    <h1>${title || ""}</h1>${desc ? `<p>${desc}</p>` : ""}</div>`;
  };
  var mascot = () => `<span class="mascot" aria-hidden="true">${LOGO_PARTS.map((p) => `<img class="${p.n.startsWith("dot") ? "dot " : ""}${p.n}" src="./logo/${p.n}.png" alt="" style="left:${p.x}%;top:${p.y}%;width:${p.w}%">`).join("")}</span>`;
  var brand = () => `<a class="brand" href="#/" aria-label="\uD568\uAED8\uD558\uB791 \uCC98\uC74C \uD654\uBA74"><span class="logo-chip">${mascot()}<img class="word" src="./logo-word.png" alt="\uD568\uAED8\uD558\uB791 \uC0AC\uD68C\uC801\uD611\uB3D9\uC870\uD569"></span></a>`;
  async function render(top) {
    const seq = ++renderSeq;
    if (!S.parent.breathing) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    let space, title, html, nav = null, back = null, current = null, plain = false;
    try {
      if (!S.st) S.st = await api("/state");
      const r = route(), u = S.st.user;
      if (!S.st.setupNeeded && r.name in PUBLIC) {
        space = u ? isStaff() ? "center" : "parent" : "auth";
        title = TITLES[r.name];
        html = await PUBLIC[r.name]();
        back = u ? "more" : "login";
      } else if (S.st.setupNeeded) {
        space = "auth";
        title = "\uCC98\uC74C \uC124\uC815";
        html = setupScreen();
      } else if (!u) {
        space = "auth";
        plain = true;
        html = r.name === "signup" ? signupScreen() : r.name === "login" ? loginScreen() : landingScreen();
      } else if (r.name === "kid" && (!isStaff() || can("kid"))) {
        space = "kid";
        ({ title, html, current } = await kidScreen(r.args));
        nav = r.args[0] ? "kid" : null;
      } else {
        const staff = isStaff();
        space = staff ? "center" : "parent";
        const screens = staff ? STAFF : PARENT;
        let name = r.name in screens ? r.name : staff ? firstAllowed() : "home";
        let denied = staff && !isAdmin() && (r.name === "kid" ? !can("kid") : PERM_OF[name] && !can(PERM_OF[name]));
        if (denied && r.name !== "kid" && name === "attendance") {
          name = firstAllowed();
          denied = false;
        }
        if (name !== "mood" && S.parent.breathing) {
          S.parent.breathing = false;
          clearInterval(breathTimer);
        }
        title = TITLES[name];
        plain = !staff && name === "home";
        html = denied ? `<div class="card center-text"><h3>${ic("key")} \uC774 \uBA54\uB274\uB294 \uAD8C\uD55C\uC774 \uC5C6\uC5B4\uC694</h3><p class="muted">\uD544\uC694\uD558\uBA74 \uAD00\uB9AC\uC790\uC5D0\uAC8C \uAD8C\uD55C\uC744 \uC694\uCCAD\uD574 \uC8FC\uC138\uC694.</p><a class="btn" href="#/${firstAllowed()}">\uB0B4 \uBA54\uB274\uB85C \uAC00\uAE30</a></div>` : await screens[name](r.args);
        nav = space === "center" && isAdmin() ? "admin" : space;
        if (nav === "center") NAV.center = NAV.admin.filter(([k]) => k === "more" || can(PERM_OF[k]));
        current = name;
        back = BACK[name] || (name === "pconsult" ? "home" : null);
        if (!staff && name === "guide") back = "home";
        if (!staff && name === "pconsult") title = "\uC0C1\uB2F4 \uC2E0\uCCAD";
      }
    } catch (e) {
      if (e.status === 401) {
        S.st = null;
        return render(true);
      }
      space = space || "auth";
      title = title || "\uBB38\uC81C\uAC00 \uC0DD\uACBC\uC5B4\uC694";
      html = `<div class="card"><h3>\uD654\uBA74\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694</h3><p class="muted">${esc(e.message)}</p><button class="btn" data-act="retry">\uB2E4\uC2DC \uC2DC\uB3C4</button></div>`;
    }
    if (seq !== renderSeq) return;
    document.body.dataset.space = space;
    document.body.dataset.focus = space === "kid" && ["learn", "play"].includes(current) ? "1" : "";
    const kidMode = space === "kid";
    const user = S.st?.user;
    const topNav = !kidMode && nav ? `<nav class="top-nav" aria-label="\uC8FC \uBA54\uB274">${NAV[nav].map(([k, l, i]) => `<a href="#/${k}" ${(current === "seuseuro" ? "programs" : current === "stamp" ? "pprograms" : current) === k ? 'aria-current="page"' : ""}>${ic(i)}${l}</a>`).join("")}</nav>` : "";
    $("head").innerHTML = `<div class="head-in">${kidMode ? `${brand()}<div class="head-end"><button class="icon-btn wide" data-act="kidExit">\uC5B4\uB978 \uBA54\uB274</button></div>` : `${brand()}${topNav}
       <div class="head-end">${user ? `<a class="who" href="#/me">${esc(user.name)}${isAdmin() ? " \uAD00\uB9AC\uC790" : isStaff() ? " \uC120\uC0DD\uB2D8" : ""}</a>` : S.st && !S.st.setupNeeded ? '<a class="icon-btn wide" href="#/login">\uB85C\uADF8\uC778</a>' : ""}</div>`}</div>`;
    const main = $("main");
    main.innerHTML = (kidMode || plain ? "" : pageHead(current || route().name, title, back)) + html + (kidMode ? "" : companyFooter());
    if (document.getElementById("ss-left")) {
      if (!SS.timer) SS.timer = setInterval(ssTick, 1e3);
      ssTick();
    } else ssStopTimer();
    if (top) window.scrollTo(0, 0);
    const n = $("nav");
    if (nav) {
      const items = NAV[nav];
      const base = nav === "kid" ? `kid/${route().args[0]}/` : "";
      n.hidden = false;
      n.innerHTML = `<div class="nav-in" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.map(([k, l, i]) => `<a class="nav-btn" href="#/${base}${k}" ${current === k ? 'aria-current="page"' : ""}><span class="nav-ico">${ic(i)}</span>${l}</a>`).join("")}</div>`;
    } else {
      n.hidden = true;
      n.innerHTML = "";
    }
  }
  var field = (name, label, { type = "text", value = "", hint = "", auto = "", max = "", req = true, ph = "" } = {}) => `<div class="field"><label for="f-${name}">${label}${hint ? ` <span class="hint">${hint}</span>` : ""}</label>
   <input class="inp" id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${auto ? `autocomplete="${auto}"` : ""} ${max ? `maxlength="${max}"` : ""} ${req ? "required" : ""} ${ph ? `placeholder="${esc(ph)}"` : ""}></div>`;
  function setupScreen() {
    return `<div class="auth">
    <p class="eyebrow">\uCC98\uC74C \uD55C \uBC88\uB9CC \uD558\uB294 \uC124\uC815</p>
    <h2>\uC13C\uD130 \uAD00\uB9AC\uC790 \uACC4\uC815\uC744 \uB9CC\uB4E4\uC5B4\uC694</h2>
    <p class="muted">\uC774 \uACC4\uC815\uC73C\uB85C \uC120\uC0DD\uB2D8 \uACC4\uC815\uACFC \uC544\uC774 \uBA85\uB2E8\uC744 \uAD00\uB9AC\uD574\uC694. \uBE44\uBC00\uBC88\uD638\uB294 \uC78A\uC9C0 \uC54A\uB3C4\uB85D \uB530\uB85C \uC801\uC5B4 \uB450\uC138\uC694.</p>
    <form class="card form" data-form="setup">
      ${field("centerName", "\uC13C\uD130 \uC774\uB984", { value: "\uD568\uAED8\uD558\uB791", max: 40 })}
      ${field("name", "\uAD00\uB9AC\uC790 \uC774\uB984", { max: 30, auto: "name" })}
      ${field("username", "\uC544\uC774\uB514", { hint: "\uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790 3\uC790 \uC774\uC0C1", auto: "username", max: 30 })}
      ${field("password", "\uBE44\uBC00\uBC88\uD638", { type: "password", hint: "8\uC790 \uC774\uC0C1", auto: "new-password" })}
      ${field("password2", "\uBE44\uBC00\uBC88\uD638 \uD655\uC778", { type: "password", auto: "new-password" })}
      <p class="err form-err"></p>
      <button class="btn">\uC2DC\uC791\uD558\uAE30</button>
    </form></div>`;
  }


  // 앱 하단 기업 정보
  function companyFooter() {
    const sns = [
      ["https://cafe.naver.com/guroharang", "하랑카페(네이버 카페)", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" fill="currentColor"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9c-2-1-2-4 1-5 1.5-.5 3-.2 4 .5-1 .3-2 1-2.5 2-.6 1.3-1.2 2.2-2.5 2.5z" fill="currentColor"/></svg>'],
      ["https://www.instagram.com/with_harang2023", "함께하랑 인스타그램", '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/></svg>'],
      ["https://blog.naver.com/with_harang2023", "함께하랑 블로그", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-4l-2 3-2-3H6a3 3 0 0 1-3-3z" fill="currentColor"/><text x="12" y="12.6" text-anchor="middle" font-size="6.2" font-weight="800" font-family="Arial,sans-serif" fill="#fff">blog</text></svg>']
    ];
    return `<footer class="co-foot" aria-label="함께하랑 사회적협동조합 정보">
      <div class="co-sns">${sns.map(([h, l, i]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${l}">${i}</a>`).join("")}</div>
      <img class="co-logo" src="./logo-full.png" alt="함께하랑 사회적협동조합 로고">
      <p class="co-name">함께하랑 사회적협동조합</p>
      <p class="co-ceo">대표 신순옥</p>
      <address class="co-info">
        <span>서울특별시 구로구 오리로 1130 지하1층 구로구 사회적경제빌리지 사무실5</span>
        <span>사업자등록번호 : 551-82-00561</span>
        <span>전화번호 : <a href="tel:01082252945">010-8225-2945</a> <i aria-hidden="true">|</i> 이메일 : <a href="mailto:withharang2023@gmail.com">withharang2023@gmail.com</a></span>
        <span>기타 : 후원 - 우리은행 1005-704-547597</span>
      </address>
      <p class="co-links"><a href="#/terms">이용약관</a><a href="#/privacy"><b>개인정보처리방침</b></a></p>
      <p class="co-copy">Copyright © 2026 함께하랑 사회적협동조합 All rights reserved.</p>
    </footer>`;
  }
  // 함께하랑 캘린더 (로그인 아래)
  var CAL = { y: null, m: null, sel: null };
  var CAL_PROG = [
    { t: "기초 문해 튼튼", c: "sky", days: [1, 3], time: "16:00" },
    { t: "마음 표현 미술", c: "sun", days: [2], time: "16:00" },
    { t: "토요 생활 경제 교실", c: "leaf", days: [6], time: "10:00" },
    { t: "부모 마음 쉼 모임", c: "pink", days: [5], time: "10:30", biweekly: true }
  ];
  var calYmd = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  var calToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  function calEvents(y, m, d) {
    const wd = new Date(Date.UTC(y, m, d)).getUTCDay();
    const wk = Math.floor((Date.UTC(y, m, d) / 864e5 + 3) / 7);
    const ev = CAL_PROG.filter((p) => p.days.includes(wd) && (!p.biweekly || wk % 2 === 0));
    if (m === 11 && d === 25) return [{ t: "성탄절 휴관", c: "off", time: "" }];
    if (m === 0 && d === 1) return [{ t: "신정 휴관", c: "off", time: "" }];
    if (m === 11 && d === 19) ev.push({ t: "가족 송년회", c: "pink", time: "14:00" });
    return ev;
  }
  function calendarCard() {
    const t = calToday();
    if (CAL.y === null) { CAL.y = +t.slice(0, 4); CAL.m = +t.slice(5, 7) - 1; CAL.sel = t; }
    const { y, m } = CAL;
    const first = new Date(Date.UTC(y, m, 1)).getUTCDay(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    let cells = "";
    for (let i = 0; i < first; i++) cells += '<span class="cal-cell empty"></span>';
    for (let d = 1; d <= last; d++) {
      const k = calYmd(y, m, d), ev = calEvents(y, m, d), wd = (first + d - 1) % 7;
      const dots = ev.slice(0, 3).map((e) => `<i class="cal-dot ${e.c}"></i>`).join("");
      cells += `<button type="button" class="cal-cell${k === t ? " today" : ""}${k === CAL.sel ? " sel" : ""}${wd === 0 ? " sun" : wd === 6 ? " sat" : ""}${ev.some((e) => e.c === "off") ? " off" : ""}" data-cal-day="${k}" aria-pressed="${k === CAL.sel}" aria-label="${m + 1}월 ${d}일${ev.length ? `, 일정 ${ev.length}개` : ""}"><b>${d}</b><span class="cal-dots">${dots}</span></button>`;
    }
    const [sy, sm, sd] = CAL.sel.split("-").map(Number);
    const sev = calEvents(sy, sm - 1, sd);
    const list = sev.length ? sev.map((e) => `<li><i class="cal-dot ${e.c}"></i><span>${esc(e.t)}</span>${e.time ? `<small>${e.time}</small>` : ""}</li>`).join("") : '<li class="muted">일정이 없어요.</li>';
    return `<section class="card cal-card" id="cal-card" aria-labelledby="cal-h">
      <div class="cal-head"><button type="button" class="cal-nav" data-cal-move="-1" aria-label="이전 달">‹</button>
        <h3 id="cal-h">${ic("calendar")} ${y}년 ${m + 1}월 함께하랑 일정</h3>
        <button type="button" class="cal-nav" data-cal-move="1" aria-label="다음 달">›</button></div>
      <div class="cal-week" aria-hidden="true"><span class="sun">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span class="sat">토</span></div>
      <div class="cal-grid">${cells}</div>
      <div class="cal-day"><p class="cal-day-h">${fmtDay(CAL.sel)}</p><ul class="cal-list">${list}</ul></div>
      <p class="cal-legend"><span><i class="cal-dot sky"></i>문해</span><span><i class="cal-dot sun"></i>미술</span><span><i class="cal-dot leaf"></i>경제</span><span><i class="cal-dot pink"></i>보호자·행사</span><span><i class="cal-dot off"></i>휴관</span></p>
    </section>`;
  }
  document.addEventListener("click", (e) => {
    const mv = e.target.closest("[data-cal-move]"), day = e.target.closest("[data-cal-day]");
    if (!mv && !day) return;
    if (mv) { CAL.m += +mv.dataset.calMove; if (CAL.m < 0) { CAL.m = 11; CAL.y--; } if (CAL.m > 11) { CAL.m = 0; CAL.y++; } CAL.sel = calYmd(CAL.y, CAL.m, 1); }
    if (day) CAL.sel = day.dataset.calDay;
    const box = document.getElementById("cal-card");
    if (box) { box.outerHTML = calendarCard(); const f = document.querySelector(day ? `[data-cal-day="${CAL.sel}"]` : `[data-cal-move="${mv.dataset.calMove}"]`); f && f.focus(); }
  });
  function landingScreen() {
    const feature = (cls, icon, title, tag, text) => `<div class="feature ${cls}"><div class="feature-top"><span>${ic(icon)}${title}</span><span class="chip">${tag}</span></div><p>${text}</p></div>`;
    return `<section class="hero">
      <i class="blob a"></i><i class="blob b"></i><i class="blob c"></i>
      <div class="hero-logo">${mascot()}<img class="word" src="./logo-word.png" alt="\uD568\uAED8\uD558\uB791 \uC0AC\uD68C\uC801\uD611\uB3D9\uC870\uD569"></div>
      <span class="pill">${ic("heart")}\uB290\uB9B0\uD559\uC2B5\uC790(\uACBD\uACC4\uC120\uC9C0\uB2A5\uC778)\uC640 \uAC00\uC871\uC774 \uD568\uAED8</span>
      <h1>\uC138\uC0C1\uC5D0 <em>\uD558\uB791</em>\uC744 \uB354\uD558\uAE30 \uD558\uB2E4</h1>
      <p>\uC544\uC774\uB294 \uC990\uAC81\uAC8C \uBC30\uC6B0\uACE0, \uBCF4\uD638\uC790\uB294 \uC18C\uC2DD\uACFC \uC704\uB85C\uB97C \uB098\uB204\uACE0, \uC120\uC0DD\uB2D8\uC740 \uC544\uC774\uC5D0\uAC8C \uB354 \uC9D1\uC911\uD560 \uC218 \uC788\uB3C4\uB85D \uD568\uAED8\uD560\uAC8C\uC694.</p>
      <div class="actions"><a class="btn" href="#/login">\uB85C\uADF8\uC778</a><a class="btn ghost" href="#/signup">\uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785</a></div>
    </section>
    ${calendarCard()}
    <div class="features">
      ${feature("", "calendar", "\uD504\uB85C\uADF8\uB7A8", "\uC218\uAC15\uC2E0\uCCAD", "\uC13C\uD130 \uD504\uB85C\uADF8\uB7A8\uC744 \uC0B4\uD3B4\uBCF4\uACE0 \uC544\uC774\uBCC4\uB85C \uC2E0\uCCAD\uD574\uC694.")}
      ${feature("green", "chat", "\uBCF4\uD638\uC790 \uC774\uC57C\uAE30\uBC29", "\uB2C9\uB124\uC784", "\uBE44\uC2B7\uD55C \uACE0\uBBFC\uC744 \uAC00\uC9C4 \uBCF4\uD638\uC790\uB07C\uB9AC \uB9C8\uC74C\uC744 \uB098\uB220\uC694.")}
      ${feature("sun", "smile", "\uC544\uC774 \uBC30\uC6C0\uD130", "\uD558\uB8E8 3\uBB38\uC81C", "\uB0B4 \uCE90\uB9AD\uD130\uB85C \uCD9C\uC11D\uD558\uACE0, \uBC30\uC6B0\uACE0, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4\uB97C \uBAA8\uC544\uC694.")}
    </div>
    <div class="hl-landing">${linksStrip()}</div>
    <p class="foot-links"><a href="#/links">\uD558\uB791 \uB9C1\uD06C</a> \xB7 <a href="#/manual">\uC0AC\uC6A9 \uC548\uB0B4</a> \xB7 <a href="#/install">\uC571 \uC124\uCE58 \uC548\uB0B4</a> \xB7 <a href="#/privacy">\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68</a> \xB7 <a href="#/terms">\uC774\uC6A9\uC57D\uAD00</a></p>`;
  }
  function loginScreen() {
    return `<div class="auth">
    <p class="eyebrow">${esc(S.st.center)}</p>
    <h2>\uB85C\uADF8\uC778</h2>
    <form class="card form" data-form="login">
      ${field("username", "\uC544\uC774\uB514", { auto: "username", max: 30 })}
      ${field("password", "\uBE44\uBC00\uBC88\uD638", { type: "password", auto: "current-password" })}
      <p class="err form-err"></p>
      <button class="btn">\uB85C\uADF8\uC778</button>
    </form>
    ${calendarCard()}
    <div class="card"><h3>\uBCF4\uD638\uC790\uC774\uC2E0\uAC00\uC694?</h3><p class="muted small">\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785\uD558\uBA74 \uC6B0\uB9AC \uC544\uC774\uC640 \uC5F0\uACB0\uB3FC\uC694.</p>
      <a class="btn ghost full-btn" href="#/signup">\uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785\uD558\uAE30</a></div>
    <p class="muted small center-text">\uC544\uC774\uB514\uB098 \uBE44\uBC00\uBC88\uD638\uB97C \uC78A\uC5C8\uB2E4\uBA74 \uC13C\uD130 \uC120\uC0DD\uB2D8\uAED8 \uB9D0\uC500\uD574 \uC8FC\uC138\uC694.</p>
    <p class="muted small center-text"><a href="#/links">\uD558\uB791 \uB9C1\uD06C</a> \xB7 <a href="#/manual">\uC0AC\uC6A9 \uC548\uB0B4</a> \xB7 <a href="#/install">\uC571 \uC124\uCE58 \uC548\uB0B4</a> \xB7 <a href="#/privacy">\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68</a> \xB7 <a href="#/terms">\uC774\uC6A9\uC57D\uAD00</a></p></div>`;
  }
  function signupScreen() {
    return `<div class="auth">
    <a href="#/login" class="muted small">\u2190 \uB85C\uADF8\uC778\uC73C\uB85C \uB3CC\uC544\uAC00\uAE30</a>
    <h2>\uBCF4\uD638\uC790 \uAC00\uC785</h2>
    <form class="card form" data-form="signup">
      ${field("code", "\uCD08\uB300 \uCF54\uB4DC", { hint: "\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 8\uC790\uB9AC", max: 20, ph: "\uC608: K7MP2QXA" })}
      ${field("name", "\uBCF4\uD638\uC790 \uC774\uB984", { max: 30, auto: "name", hint: "\uC13C\uD130 \uC120\uC0DD\uB2D8\uB9CC \uBD10\uC694" })}
      ${field("nickname", "\uC774\uC57C\uAE30\uBC29 \uB2C9\uB124\uC784", { max: 12, hint: "\uB2E4\uB978 \uBCF4\uD638\uC790\uC5D0\uAC8C \uBCF4\uC774\uB294 \uC774\uB984", ph: "\uC608: \uD574\uBC14\uB77C\uAE30" })}
      ${field("username", "\uC544\uC774\uB514", { hint: "\uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790 3\uC790 \uC774\uC0C1", auto: "username", max: 30 })}
      ${field("password", "\uBE44\uBC00\uBC88\uD638", { type: "password", hint: "8\uC790 \uC774\uC0C1", auto: "new-password" })}
      ${field("password2", "\uBE44\uBC00\uBC88\uD638 \uD655\uC778", { type: "password", auto: "new-password" })}
      <label class="checkrow"><input type="checkbox" name="agree" required><span><a href="#/privacy" target="_blank" rel="noopener">\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68</a>\uACFC <a href="#/terms" target="_blank" rel="noopener">\uC774\uC6A9\uC57D\uAD00</a>\uC744 \uC77D\uC5C8\uACE0, \uC544\uC774 \uC815\uBCF4\uB97C \uC13C\uD130\uAC00 \uB2E4\uB8E8\uB294 \uB370 \uB3D9\uC758\uD574\uC694.</span></label>
      <p class="err form-err"></p>
      <button class="btn">\uAC00\uC785\uD558\uAE30</button>
    </form></div>`;
  }
  var posterSrc = (p) => p.posterSrc || `/api/programs/${p.id}/poster?v=${encodeURIComponent(p.poster)}`;
  var posterThumb = (p) => p.poster ? `<button type="button" class="poster" data-act="posterOpen" data-arg="${p.id}" aria-label="${esc(p.title)} \uD3EC\uC2A4\uD130 \uD06C\uAC8C \uBCF4\uAE30"><img src="${esc(posterSrc(p))}" alt="${esc(p.title)} \uD3EC\uC2A4\uD130" loading="lazy"><span>\uB20C\uB7EC\uC11C \uD06C\uAC8C \uBCF4\uAE30</span></button>` : "";
  var closePoster = () => document.querySelector(".poster-view")?.remove();
  window.addEventListener("hashchange", closePoster);
  async function shrinkImage(file) {
    if (!/^image\/(jpeg|png)$/.test(file.type)) throw new Error("\uD3EC\uC2A4\uD130\uB294 JPG \uB610\uB294 PNG \uADF8\uB9BC\uB9CC \uC62C\uB9B4 \uC218 \uC788\uC5B4\uC694.");
    let bmp;
    try {
      bmp = await createImageBitmap(file);
    } catch {
      throw new Error("\uADF8\uB9BC\uC744 \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uB2E4\uB978 \uD30C\uC77C\uC744 \uACE8\uB77C \uC8FC\uC138\uC694.");
    }
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * k));
    c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return c.toDataURL("image/jpeg", 0.85);
  }
  var STAFF = {
    async attendance() {
      const ui = S.ui.att ||= { date: S.st.today, program: 0 };
      const [progs, data] = await Promise.all([api("/programs?all=1"), api(`/attendance?date=${ui.date}&program=${ui.program}`)]);
      const counts = { \uCD9C\uC11D: 0, \uC9C0\uAC01: 0, \uC870\uD1F4: 0, \uACB0\uC11D: 0, \uBBF8\uD655\uC778: 0 };
      data.children.forEach((c) => counts[c.status || "\uBBF8\uD655\uC778"]++);
      const isToday = ui.date === S.st.today;
      const rows = data.children.map((c) => `
      <div class="att-row">
        <span class="avatar sm" aria-hidden="true">${c.avatar}</span>
        <div class="att-name"><b>${esc(c.name)}</b>${c.time ? ` <span class="chip acc">${c.byKid ? "\uD0DC\uBE14\uB9BF " : ""}${c.time}</span>` : ""}</div>
        <div class="seg4" role="group" aria-label="${esc(c.name)} \uCD9C\uACB0">${STATUSES.map((s) => `<button class="st st-${s}" aria-pressed="${c.status === s}" data-act="att" data-arg="${c.id}|${s}">${s}</button>`).join("")}</div>
        ${c.status && c.status !== "\uCD9C\uC11D" ? `<input class="inp sm reason" aria-label="${esc(c.name)} \uC0AC\uC720" data-change="attReason" data-child="${c.id}" data-status="${c.status}" maxlength="60" placeholder="\uC0AC\uC720 (\uC608: \uAC10\uAE30)" value="${esc(c.reason)}">` : ""}
      </div>`).join("");
      return `
      <div class="card toolbar">
        <div class="field"><label for="att-date">\uB0A0\uC9DC</label><input class="inp" type="date" id="att-date" data-change="attDate" value="${ui.date}" max="${S.st.today}"></div>
        <div class="field"><label for="att-prog">\uAD6C\uBD84</label><select class="inp" id="att-prog" data-change="attProgram"><option value="0">\uC13C\uD130 \uC774\uC6A9(\uC77C\uBC18)</option>${progs.map((p) => `<option value="${p.id}" ${Number(ui.program) === p.id ? "selected" : ""}>${esc(p.title)}</option>`).join("")}</select></div>
      </div>
      <div class="row-between"><h2 class="sub">${fmtDay(ui.date)}</h2><div class="sum">${Object.entries(counts).filter(([, v]) => v).map(([k, v]) => `<span class="chip st-${k}">${k} ${v}</span>`).join("")}</div></div>
      ${isToday && Number(ui.program) === 0 ? `<a class="btn ghost full-btn" href="#/kid">${ic("tablet")} \uC544\uC774 \uCCB4\uD06C\uC778 \uD654\uBA74 \uC5F4\uAE30 (\uC13C\uD130 \uD0DC\uBE14\uB9BF)</a>` : ""}
      ${data.children.length ? `<div class="card list-card">${rows}</div><p class="muted small">\uAC19\uC740 \uC0C1\uD0DC\uB97C \uD55C \uBC88 \uB354 \uB204\uB974\uBA74 \uAE30\uB85D\uC774 \uC9C0\uC6CC\uC838\uC694.</p>` : empty(Number(ui.program) ? "\uC774 \uD504\uB85C\uADF8\uB7A8\uC5D0 \uC2B9\uC778\uB41C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694. \uD504\uB85C\uADF8\uB7A8 \uD654\uBA74\uC5D0\uC11C \uC2E0\uCCAD\uC744 \uC2B9\uC778\uD574 \uC8FC\uC138\uC694." : "\uB4F1\uB85D\uB41C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694. \uB354\uBCF4\uAE30 \u2192 \uC544\uC774 \uBA85\uB2E8\uC5D0\uC11C \uBA3C\uC800 \uB4F1\uB85D\uD574 \uC8FC\uC138\uC694.")}`;
    },
    async programs() {
      const ui = S.ui.prog ||= { form: null, open: null };
      const list = await api("/programs?all=1");
      const enroll = ui.open ? await api(`/programs/${ui.open}/enrollments`) : [];
      const editing = ui.form && ui.form !== "new" ? list.find((p) => p.id === ui.form) : null;
      const f = editing || { title: "", description: "", audience: "", schedule: "", capacity: 10, open: 1 };
      const form = ui.form ? `<form class="card form" data-form="program">
        <h3>${editing ? "\uD504\uB85C\uADF8\uB7A8 \uACE0\uCE58\uAE30" : "\uC0C8 \uD504\uB85C\uADF8\uB7A8"}</h3>
        <input type="hidden" name="id" value="${editing ? editing.id : ""}">
        ${field("title", "\uD504\uB85C\uADF8\uB7A8 \uC774\uB984", { value: f.title, max: 60 })}
        <div class="field"><label for="f-description">\uC124\uBA85</label><textarea class="inp" id="f-description" name="description" maxlength="300">${esc(f.description)}</textarea></div>
        <div class="grid2">${field("audience", "\uB300\uC0C1", { value: f.audience, max: 60, req: false, ph: "\uC608: \uCD08\uB4F1 3~6\uD559\uB144" })}${field("schedule", "\uC77C\uC815", { value: f.schedule, max: 60, req: false, ph: "\uC608: \uD1A0 10:00~11:30" })}</div>
        <div class="grid2">${field("capacity", "\uC815\uC6D0", { type: "number", value: f.capacity })}
          <label class="checkrow" style="align-self:end"><input type="checkbox" name="open" ${Number(f.open) ? "checked" : ""}><span>\uC2E0\uCCAD \uBC1B\uAE30</span></label></div>
        <div class="field"><label for="f-poster">\uD3EC\uC2A4\uD130(\uC6F9 \uC790\uBCF4) <span class="hint">\uC120\uD0DD \xB7 JPG, PNG \uD55C \uC7A5</span></label>
          ${editing ? posterThumb(editing) : ""}
          <input class="inp" id="f-poster" name="poster" type="file" accept="image/jpeg,image/png">
          ${editing?.poster ? '<label class="checkrow"><input type="checkbox" name="removePoster"><span>\uC9C0\uAE08 \uD3EC\uC2A4\uD130 \uBE7C\uAE30</span></label>' : ""}
          <p class="muted small">\uB0A0\uC9DC\xB7\uB300\uC0C1\uC740 \uC704 \uCE78\uC5D0\uB3C4 \uAE00\uB85C \uC801\uC5B4 \uC8FC\uC138\uC694. \uC544\uC774 \uC5BC\uAD74\uC774\uB098 \uC774\uB984\uC774 \uBCF4\uC774\uB294 \uADF8\uB9BC\uC740 \uBCF4\uD638\uC790 \uB3D9\uC758\uB97C \uBC1B\uC740 \uAC83\uB9CC \uC62C\uB824\uC694.</p></div>
        <p class="err form-err"></p>
        <div class="btn-row"><button class="btn">${editing ? "\uACE0\uCE5C \uB0B4\uC6A9 \uC800\uC7A5" : "\uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30"}</button><button type="button" class="btn ghost" data-act="progForm" data-arg="">\uCDE8\uC18C</button></div>
      </form>` : can("progEdit") ? `<button class="btn full-btn" data-act="progForm" data-arg="new">${ic("plus")} \uC0C8 \uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30</button>` : `<div class="notice small">\uD504\uB85C\uADF8\uB7A8 \uB9CC\uB4E4\uAE30\u00B7\uACE0\uCE58\uAE30\u00B7\uB9C8\uAC10 \uAD8C\uD55C\uC774 \uC5C6\uC5B4\uC694. \uD544\uC694\uD558\uBA74 \uAD00\uB9AC\uC790\uC5D0\uAC8C \uC694\uCCAD\uD574 \uC8FC\uC138\uC694. \uC2E0\uCCAD \uD655\uC778\uACFC \uC815\uB9AC\uB294 \uD560 \uC218 \uC788\uC5B4\uC694.</div>`;
      const cards = list.map((p) => {
        const taken = p.approved + p.pending;
        const open = ui.open === p.id;
        return `<div class="card prog">
        <div class="row-between"><h3>${esc(p.title)}</h3><span class="chip ${Number(p.open) ? "acc" : ""}">${Number(p.open) ? "\uBAA8\uC9D1 \uC911" : "\uB9C8\uAC10"}</span></div>
        ${posterThumb(p)}
        ${p.description ? `<p class="muted small">${esc(p.description)}</p>` : ""}
        <div class="meta">${p.audience ? `<span>${esc(p.audience)}</span>` : ""}${p.schedule ? `<span>${esc(p.schedule)}</span>` : ""}</div>
        <div class="small row-between"><span>\uC2B9\uC778 ${p.approved}\uBA85 \xB7 \uD655\uC778 \uD544\uC694 ${p.pending}\uBA85${p.waitlist ? ` \xB7 \uB300\uAE30 ${p.waitlist}\uBA85` : ""}</span><span>\uC815\uC6D0 ${p.capacity}\uBA85</span></div>
        <div class="bar"><i style="width:${Math.min(100, taken / p.capacity * 100)}%"></i></div>
        <div class="btn-row tight">
          <button class="mini" data-act="progOpen" data-arg="${p.id}" aria-expanded="${open}">\uC2E0\uCCAD \uAD00\uB9AC</button>
          ${can("progEdit") ? `<button class="mini" data-act="progForm" data-arg="${p.id}">\uACE0\uCE58\uAE30</button>
          <button class="mini" data-act="progToggle" data-arg="${p.id}">${Number(p.open) ? "\uBAA8\uC9D1 \uB9C8\uAC10" : "\uB2E4\uC2DC \uC5F4\uAE30"}</button>` : ""}
        </div>
        ${open ? `<div class="sublist">${enroll.length ? enroll.map((e) => `<div class="enr-row">
            <span class="avatar xs" aria-hidden="true">${e.avatar}</span>
            <div class="grow"><b>${esc(e.child_name)}</b> <span class="muted small">${esc(e.parent_name || "")} \xB7 ${fmtDate(e.created_at)}</span></div>
            <span class="chip ${e.status === "approved" ? "acc" : ""}">${ENROLL_LABEL[e.status]}</span>
            <div class="btn-row tight">${["approved", "waitlist", "cancelled"].filter((s) => s !== e.status).map((s) => `<button class="mini" data-act="enroll" data-arg="${e.id}|${s}">${{ approved: "\uC2B9\uC778", waitlist: "\uB300\uAE30", cancelled: "\uCDE8\uC18C" }[s]}</button>`).join("")}</div>
          </div>`).join("") : '<p class="muted small">\uC544\uC9C1 \uC2E0\uCCAD\uC774 \uC5C6\uC5B4\uC694.</p>'}</div>` : ""}
      </div>`;
      }).join("");
      return ssProgramCard(true) + form + (list.length ? cards : empty("\uC544\uC9C1 \uD504\uB85C\uADF8\uB7A8\uC774 \uC5C6\uC5B4\uC694. \uC704\uC5D0\uC11C \uC0C8 \uD504\uB85C\uADF8\uB7A8\uC744 \uB9CC\uB4E4\uC5B4 \uC8FC\uC138\uC694."));
    },
    async notices() {
      const list = await api("/notices");
      return `<form class="card form" data-form="notice">
        <h3>\uACF5\uC9C0 \uC4F0\uAE30</h3>
        <div class="field"><label for="f-kind">\uC885\uB958</label><select class="inp" id="f-kind" name="kind">${["\uC77C\uBC18", "\uC911\uC694", "\uD504\uB85C\uADF8\uB7A8", "\uD589\uC0AC"].map((k) => `<option>${k}</option>`).join("")}</select></div>
        ${field("title", "\uC81C\uBAA9", { max: 80 })}
        <div class="field"><label for="f-body">\uB0B4\uC6A9</label><textarea class="inp" id="f-body" name="body" maxlength="2000"></textarea></div>
        <p class="err form-err"></p>
        <button class="btn">\uACF5\uC9C0 \uC62C\uB9AC\uAE30</button>
      </form>
      ${list.length ? list.map((n) => `<div class="card">
        <div class="row-between"><span class="chip ${n.kind === "\uC911\uC694" ? "acc" : ""}">${n.kind}</span><span class="muted small">${fmtDate(n.created_at)} \xB7 ${esc(n.author || "")}</span></div>
        <h3 style="margin-top:8px">${esc(n.title)}</h3>${n.body ? `<p class="pre">${esc(n.body)}</p>` : ""}
        ${S.ui.delNotice === n.id ? `<div class="confirm"><b>\uC774 \uACF5\uC9C0\uB97C \uC9C0\uC6B8\uAE4C\uC694?</b><div class="btn-row"><button class="btn" data-act="noticeDel" data-arg="${n.id}">\uC9C0\uC6B0\uAE30</button><button class="btn ghost" data-act="uiSet" data-arg="delNotice|">\uCDE8\uC18C</button></div></div>` : `<button class="mini" data-act="uiSet" data-arg="delNotice|${n.id}">\uC9C0\uC6B0\uAE30</button>`}
      </div>`).join("") : empty("\uC544\uC9C1 \uACF5\uC9C0\uAC00 \uC5C6\uC5B4\uC694.")}`;
    },
    async report() {
      if (!can("report")) return empty("\uBCF4\uACE0\uC11C \uAD8C\uD55C\uC774 \uC5C6\uC5B4\uC694. \uAD00\uB9AC\uC790\uC5D0\uAC8C \uC694\uCCAD\uD574 \uC8FC\uC138\uC694.");
      const ui = S.ui.rep ||= { period: S.st.today.slice(0, 7) };
      const [y, m] = S.st.today.split("-").map(Number);
      const opts = [];
      for (let i = 0; i < 12; i++) {
        const d = new Date(Date.UTC(y, m - 1 - i, 1));
        const v = d.toISOString().slice(0, 7);
        opts.push([v, `${d.getUTCFullYear()}\uB144 ${d.getUTCMonth() + 1}\uC6D4`]);
      }
      const q = Math.ceil(m / 3);
      for (let i = 0; i < 4; i++) {
        let qq = q - i, yy = y;
        while (qq < 1) {
          qq += 4;
          yy--;
        }
        opts.push([`${yy}-Q${qq}`, `${yy}\uB144 ${qq}\uBD84\uAE30`]);
      }
      opts.push([String(y), `${y}\uB144 \uC804\uCCB4`], [String(y - 1), `${y - 1}\uB144 \uC804\uCCB4`]);
      const r = await api("/reports?period=" + encodeURIComponent(ui.period));
      const s = r.summary;
      const kpi = [
        [s.activeKids + "\uBA85", "\uB4F1\uB85D \uC544\uB3D9"],
        [s.newKids + "\uBA85", "\uC2E0\uADDC \uB4F1\uB85D"],
        [s.unique + "\uBA85", "\uC2E4\uC778\uC6D0"],
        [s.visits + "\uBA85", "\uC5F0\uC778\uC6D0"],
        [s.rate == null ? "-" : s.rate + "%", "\uCD9C\uC11D\uB960"],
        [s.sessions + "\uD68C", "\uC6B4\uC601 \uD69F\uC218"],
        [s.approvedEnrollments + "\uAC74", "\uC218\uAC15 \uC2B9\uC778"],
        [s.satisfied == null ? "-" : s.satisfied + "%", `\uB9CC\uC871 \uC751\uB2F5 (${s.ratingCount}\uBA85)`]
      ];
      return `<div class="card toolbar"><div class="field"><label for="rep-p">\uAE30\uAC04</label>
        <select class="inp" id="rep-p" data-change="repPeriod">${opts.map(([v, l]) => `<option value="${v}" ${ui.period === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <a class="btn" href="/api/reports.csv?period=${encodeURIComponent(ui.period)}" download>\uC5D1\uC140(CSV) \uB0B4\uB824\uBC1B\uAE30</a></div>
      <p class="muted small">\uCD9C\uACB0, \uC218\uAC15\uC2E0\uCCAD, \uB9CC\uC871\uB3C4 \uAE30\uB85D\uC5D0\uC11C \uC790\uB3D9\uC73C\uB85C \uACC4\uC0B0\uD574\uC694. \uC2E4\uC778\uC6D0\uC740 \uD55C \uBC88 \uC774\uC0C1 \uCD9C\uC11D\uD55C \uC544\uC774 \uC218, \uC5F0\uC778\uC6D0\uC740 \uCD9C\uC11D \uAE30\uB85D \uC218\uC608\uC694.</p>
      <div class="kpis">${kpi.map(([v, l]) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
      <div class="card"><h3>\uD504\uB85C\uADF8\uB7A8\uBCC4 \uC2E4\uC801 \xB7 ${esc(r.label)}</h3>
        ${r.byProgram.length ? `<div class="tbl-wrap"><table><thead><tr><th>\uAD6C\uBD84</th><th>\uC6B4\uC601</th><th>\uC2E4\uC778\uC6D0</th><th>\uC5F0\uC778\uC6D0</th><th>\uCD9C\uC11D\uB960</th></tr></thead>
        <tbody>${r.byProgram.map((p) => `<tr><td>${esc(p.program)}</td><td>${p.sessions}\uD68C</td><td>${p.unique}</td><td>${p.visits}</td><td>${p.rate == null ? "-" : p.rate + "%"}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">\uC774 \uAE30\uAC04\uC5D0\uB294 \uCD9C\uACB0 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.</p>'}</div>
      <p class="muted small">\uAE30\uAD00\uC5D0 \uC81C\uCD9C\uD558\uB294 \uD55C\uAE00\xB7\uC5D1\uC140 \uC591\uC2DD\uC5D0 \uB9DE\uCD98 \uD30C\uC77C\uC740, \uC2E4\uC81C \uC591\uC2DD\uC744 \uBC1B\uC740 \uB4A4 \uD56D\uBAA9\uC744 \uB9DE\uCDB0 \uCD94\uAC00\uD560 \uC608\uC815\uC774\uC5D0\uC694.</p>`;
    },
    async more() {
      const cons = await api("/consults");
      const waiting = cons.filter((c) => c.status === "\uC811\uC218").length;
      const items = [
        ["children", "users", isAdmin() ? "\uC544\uC774 \uBA85\uB2E8 \xB7 \uCD08\uB300 \uCF54\uB4DC" : "\uC544\uC774 \uBA85\uB2E8", isAdmin() ? "\uC544\uC774 \uB4F1\uB85D, \uBCF4\uD638\uC790 \uC5F0\uACB0 \uCF54\uB4DC, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4" : "\uC544\uC774 \uBCF4\uAE30, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4"],
        ["kid", "tablet", "\uC544\uC774 \uCCB4\uD06C\uC778 \uD654\uBA74", "\uC13C\uD130 \uD0DC\uBE14\uB9BF\uC5D0\uC11C \uC544\uC774\uAC00 \uC9C1\uC811 \uCD9C\uC11D"],
        ["guide", "compass", "\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774", "\uC6E9\uC2AC\uB7EC \uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C, \uC9C0\uC6D0\uACC4\uD68D \uB9CC\uB4E4\uAE30"],
        ["community", "chat", "\uBD80\uBAA8 \uC774\uC57C\uAE30\uBC29", "\uBCF4\uD638\uC790 \uAE00 \uBCF4\uAE30\uC640 \uAD00\uB9AC"],
        ["consults", "talk", "\uC0C1\uB2F4 \uC2E0\uCCAD", waiting ? `\uC0C8 \uC2E0\uCCAD ${waiting}\uAC74` : "\uBCF4\uD638\uC790 \uC0C1\uB2F4 \uC694\uCCAD"],
        ...can("report") ? [["report", "chart", "\uBCF4\uACE0\uC11C \xB7 \uC2E4\uC801", "\uC2E4\uC778\uC6D0, \uC5F0\uC778\uC6D0, \uCD9C\uC11D\uB960, \uC5D1\uC140 \uB0B4\uB824\uBC1B\uAE30"]] : [],
        ...isAdmin() ? [["moderation", "flag", "\uC2E0\uACE0 \uD655\uC778", "\uC2E0\uACE0\uB41C \uAE00\uACFC \uB313\uAE00 \uCC98\uB9AC"]] : [],
        ...isAdmin() ? [["accounts", "key", "\uACC4\uC815 \uAD00\uB9AC \xB7 \uAD8C\uD55C \xB7 \uBC31\uC5C5", "\uC120\uC0DD\uB2D8 \uACC4\uC815, \uBA54\uB274\uBCC4 \uAD8C\uD55C, \uB370\uC774\uD130 \uBC31\uC5C5"]] : [],
        ["links", "link", "\uD558\uB791 \uB9C1\uD06C \uBAA8\uC74C", "\uD648\uD398\uC774\uC9C0, \uCE74\uD398, \uBE14\uB85C\uADF8, \uC778\uC2A4\uD0C0\uADF8\uB7A8, \uC11C\uD3EC\uD130\uC988"],
        ["manual", "book", "\uC0AC\uC6A9 \uC548\uB0B4", "\uC5ED\uD560\uBCC4 \uC720\uC800 \uC2A4\uD1A0\uB9AC, \uB530\uB77C \uD558\uAE30, \uC790\uC8FC \uBB3B\uB294 \uC9C8\uBB38"],
        ["install", "tablet", "\uC571 \uC124\uCE58 \uC548\uB0B4", "\uD734\uB300\uD3F0\xB7\uD0DC\uBE14\uB9BF \uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00, \uC571 \uC8FC\uC18C"],
        ["privacy", "clip", "\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68 \xB7 \uC774\uC6A9\uC57D\uAD00", "\uCD08\uC548, \uC13C\uD130\uAC00 \uCC44\uC6B0\uACE0 \uAC80\uD1A0 \uD6C4 \uC0AC\uC6A9"],
        ["me", "user", "\uB0B4 \uC815\uBCF4", "\uBE44\uBC00\uBC88\uD638 \uBC14\uAFB8\uAE30, \uB85C\uADF8\uC544\uC6C3"]
      ];
      return menuList(items.filter(([k]) => !PERM_OF[k] || can(PERM_OF[k])));
    },
    async children() {
      const kids = await api("/children");
      const ui = S.ui.kids ||= { edit: null, avatar: AVATARS[0] };
      const avatarPick = (name, cur) => `<div class="avatar-pick" role="radiogroup" aria-label="\uCE90\uB9AD\uD130">${AVATARS.map((a) => `<label><input type="radio" name="${name}" value="${a}" ${a === cur ? "checked" : ""}><span>${a}</span></label>`).join("")}</div>`;
      const admin = isAdmin();
      return `${admin ? `<form class="card form" data-form="child">
        <h3>\uC544\uC774 \uB4F1\uB85D</h3>
        <div class="grid2">${field("name", "\uC774\uB984", { max: 20, hint: "\uC13C\uD130 \uC548\uC5D0\uC11C \uBD80\uB974\uB294 \uC774\uB984" })}${field("grade", "\uD559\uB144", { max: 20, req: false, ph: "\uC608: \uCD08\uB4F1 4\uD559\uB144" })}</div>
        <div class="field"><span class="label">\uCE90\uB9AD\uD130 <span class="hint">\uCD9C\uC11D\uD560 \uB54C \uC544\uC774\uAC00 \uCC3E\uB294 \uADF8\uB9BC</span></span>${avatarPick("avatar", ui.avatar)}</div>
        <p class="err form-err"></p>
        <button class="btn">\uB4F1\uB85D\uD558\uAE30</button>
      </form>
      <div class="card small"><b>\uBCF4\uD638\uC790 \uC5F0\uACB0 \uBC29\uBC95</b><p class="muted" style="margin:4px 0 0">\uC544\uC774\uB9C8\uB2E4 \uCD08\uB300 \uCF54\uB4DC\uB97C \uB9CC\uB4E4\uC5B4 \uC571 \uC8FC\uC18C\uC640 \uD568\uAED8 \uBCF4\uD638\uC790\uC5D0\uAC8C \uC54C\uB824 \uC8FC\uC138\uC694. \uBCF4\uD638\uC790\uAC00 \u300C\uCD08\uB300 \uCF54\uB4DC\uB85C \uAC00\uC785\uD558\uAE30\u300D\uC5D0 \uC785\uB825\uD558\uBA74 \uC544\uC774\uC640 \uC5F0\uACB0\uB3FC\uC694. \uCF54\uB4DC\uB294 \uD55C \uBC88\uB9CC \uC4F8 \uC218 \uC788\uC5B4\uC694.</p></div>` : `<div class="notice small">\uC544\uC774 \uB4F1\uB85D, \uCD08\uB300 \uCF54\uB4DC, \uC815\uBCF4 \uACE0\uCE58\uAE30\uB294 \uAD00\uB9AC\uC790\uAC00 \uD574\uC694. \uC120\uC0DD\uB2D8\uC740 \uC544\uC774\uB97C \uBCF4\uACE0 \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4\uB97C \uC904 \uC218 \uC788\uC5B4\uC694.</div>`}
      ${kids.length ? kids.map((k) => ui.edit === k.id ? `<form class="card form" data-form="childEdit">
          <input type="hidden" name="id" value="${k.id}">
          <div class="grid2">${field("name", "\uC774\uB984", { value: k.name, max: 20 })}${field("grade", "\uD559\uB144", { value: k.grade || "", max: 20, req: false })}</div>
          ${avatarPick("avatar", k.avatar)}
          <p class="err form-err"></p>
          <div class="btn-row"><button class="btn">\uC800\uC7A5</button><button type="button" class="btn ghost" data-act="kidEdit" data-arg="">\uCDE8\uC18C</button></div>
        </form>` : `<div class="card kid-card ${Number(k.active) ? "" : "dim"}">
          <div class="row"><span class="avatar sm" aria-hidden="true">${k.avatar}</span>
            <div class="grow"><b>${esc(k.name)}</b> ${k.grade ? `<span class="muted small">${esc(k.grade)}</span>` : ""} ${Number(k.active) ? "" : '<span class="chip">\uADF8\uB9CC \uB2E4\uB2D8</span>'}
            <div class="muted small">${k.parents.length ? "\uBCF4\uD638\uC790: " + k.parents.map(esc).join(", ") : "\uC5F0\uACB0\uB41C \uBCF4\uD638\uC790 \uC5C6\uC74C"}</div></div></div>
          ${admin ? `<div class="invite">${k.invite ? `<span>\uCD08\uB300 \uCF54\uB4DC</span><code>${k.invite}</code><button class="mini" data-act="copy" data-arg="${k.invite}">\uBCF5\uC0AC</button><button class="mini" data-act="invite" data-arg="${k.id}">\uC0C8 \uCF54\uB4DC</button>` : `<button class="mini" data-act="invite" data-arg="${k.id}">${ic("link")} \uCD08\uB300 \uCF54\uB4DC \uB9CC\uB4E4\uAE30</button>`}</div>` : ""}
          <div class="btn-row tight">
            <button class="mini" data-act="giveSticker" data-arg="${k.id}">${ic("star")} \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4</button>
            ${admin ? `<button class="mini" data-act="kidEdit" data-arg="${k.id}">\uACE0\uCE58\uAE30</button>
            <button class="mini" data-act="kidActive" data-arg="${k.id}|${Number(k.active) ? 0 : 1}">${Number(k.active) ? "\uADF8\uB9CC \uB2E4\uB2D8\uC73C\uB85C" : "\uB2E4\uC2DC \uB2E4\uB2D8\uC73C\uB85C"}</button>` : ""}
          </div></div>`).join("") : empty("\uC544\uC9C1 \uB4F1\uB85D\uD55C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694.")}`;
    },
    async consults() {
      const list = await api("/consults");
      return list.length ? list.map((c) => `<div class="card">
        <div class="row-between"><span class="chip acc">${esc(c.topic)}</span><span class="chip st-${c.status === "\uC644\uB8CC" ? "\uCD9C\uC11D" : c.status === "\uC5F0\uB77D\uD568" ? "\uC9C0\uAC01" : "\uBBF8\uD655\uC778"}">${c.status}</span></div>
        <h3 style="margin-top:8px">${esc(c.parent_name)}${c.child_name ? ` \xB7 ${esc(c.child_name)}` : ""}</h3>
        ${c.message ? `<p class="pre">${esc(c.message)}</p>` : ""}
        <div class="row-between"><span class="muted small">${fmtDate(c.created_at)} \uC2E0\uCCAD</span>
        <div class="btn-row tight">${["\uC811\uC218", "\uC5F0\uB77D\uD568", "\uC644\uB8CC"].filter((s) => s !== c.status).map((s) => `<button class="mini" data-act="consultStatus" data-arg="${c.id}|${s}">${s}(\uC73C)\uB85C</button>`).join("")}</div></div>
      </div>`).join("") : empty("\uB4E4\uC5B4\uC628 \uC0C1\uB2F4 \uC2E0\uCCAD\uC774 \uC5C6\uC5B4\uC694.");
    },
    async moderation() {
      if (!isAdmin()) return empty("\uC2E0\uACE0 \uD655\uC778\uC740 \uAD00\uB9AC\uC790\uB9CC \uD560 \uC218 \uC788\uC5B4\uC694.");
      const list = await api("/moderation");
      return list.length ? list.map((r) => `<div class="card">
        <span class="muted small">${fmtDate(r.created_at)} \uC2E0\uACE0 \xB7 ${r.comment_id ? "\uB313\uAE00" : "\uAE00"}</span>
        <h3 style="margin-top:6px"><a href="#/post/${r.post_id}">${esc(r.title)}</a></h3>
        ${r.comment_body ? `<p class="pre quote">${esc(r.comment_body)}</p>` : ""}
        <div class="btn-row"><button class="btn" data-act="moderate" data-arg="${r.id}|hide">\uC228\uAE30\uAE30</button><button class="btn ghost" data-act="moderate" data-arg="${r.id}|keep">\uADF8\uB300\uB85C \uB450\uAE30</button></div>
      </div>`).join("") : empty("\uCC98\uB9AC\uD560 \uC2E0\uACE0\uAC00 \uC5C6\uC5B4\uC694.");
    },
    async accounts() {
      if (!isAdmin()) return empty("\uAD00\uB9AC\uC790\uB9CC \uBCFC \uC218 \uC788\uC5B4\uC694.");
      const users = await api("/users");
      const ui = S.ui.acc ||= { pw: null };
      const role = { admin: "\uAD00\uB9AC\uC790", teacher: "\uC120\uC0DD\uB2D8", parent: "\uC815\uD68C\uC6D0" };
      return `<div class="card"><h3>\uB370\uC774\uD130 \uBC31\uC5C5</h3>
        <p class="muted small" style="margin:0 0 10px">\uC13C\uD130 \uB370\uC774\uD130 \uC804\uCCB4\uB97C \uD30C\uC77C \uD558\uB098\uB85C \uB0B4\uB824\uBC1B\uC544\uC694. \uC8FC 1\uD68C \uC774\uC0C1 \uBC1B\uC544\uC11C USB\uB098 \uD074\uB77C\uC6B0\uB4DC \uB4DC\uB77C\uC774\uBE0C\uC5D0 \uBCF4\uAD00\uD574 \uC8FC\uC138\uC694. \uC544\uC774 \uC774\uB984\uACFC \uCD9C\uACB0\uC774 \uB4E4\uC5B4 \uC788\uC73C\uB2C8 \uC548\uC804\uD55C \uACF3\uC5D0 \uB450\uC138\uC694. (\uC13C\uD130 PC \uBC29\uC2DD\uC5D0\uC11C\uB9CC \uC4F8 \uC218 \uC788\uC5B4\uC694)</p>
        <a class="btn full-btn" href="/api/backup" download>\uBC31\uC5C5 \uD30C\uC77C \uB0B4\uB824\uBC1B\uAE30</a></div>
      <form class="card form" data-form="user">
        <h3>\uC120\uC0DD\uB2D8 \uACC4\uC815 \uB9CC\uB4E4\uAE30</h3>
        <div class="field"><label for="f-role">\uC5ED\uD560</label><select class="inp" id="f-role" name="role"><option value="teacher">\uC120\uC0DD\uB2D8</option><option value="admin">\uAD00\uB9AC\uC790</option></select></div>
        <div class="grid2">${field("name", "\uC774\uB984", { max: 30 })}${field("username", "\uC544\uC774\uB514", { max: 30, hint: "\uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790" })}</div>
        ${field("password", "\uCC98\uC74C \uBE44\uBC00\uBC88\uD638", { type: "password", hint: "8\uC790 \uC774\uC0C1, \uB85C\uADF8\uC778 \uB4A4 \uBC14\uAFB8\uB3C4\uB85D \uC548\uB0B4", auto: "new-password" })}
        <p class="err form-err"></p>
        <button class="btn">\uACC4\uC815 \uB9CC\uB4E4\uAE30</button>
      </form>
      ${permMatrix(users)}
      ${users.map((u) => `<div class="card ${Number(u.active) ? "" : "dim"}">
        <div class="row-between"><div><span class="chip ${u.role !== "parent" ? "acc" : ""}">${role[u.role]}</span> <b>${esc(u.name)}</b> <span class="muted small">@${esc(u.username)}</span></div>
        ${Number(u.active) ? "" : '<span class="chip">\uAEBC\uC9D0</span>'}</div>
        ${u.role === "teacher" ? `<p class="muted small" style="margin:6px 0 0">\uC5F4\uB9B0 \uBA54\uB274: ${PERM_LIST.filter(([k]) => permsOf(u).includes(k)).map(([, l]) => l).join(", ") || "\uC5C6\uC74C"}</p>` : ""}
        ${u.role === "parent" ? `<p class="muted small" style="margin:6px 0 0">\uB2C9\uB124\uC784 ${esc(u.nickname || "-")} \xB7 \uC544\uC774: ${u.children.length ? u.children.map(esc).join(", ") : "\uC5C6\uC74C"}</p>` : ""}
        ${ui.pw === u.id ? `<form class="form" data-form="resetPw" style="margin-top:10px"><input type="hidden" name="id" value="${u.id}">${field("password", "\uC0C8 \uBE44\uBC00\uBC88\uD638", { type: "password", hint: "8\uC790 \uC774\uC0C1", auto: "new-password" })}<p class="err form-err"></p>
          <div class="btn-row"><button class="btn">\uBC14\uAFB8\uAE30</button><button type="button" class="btn ghost" data-act="uiSetAcc" data-arg="">\uCDE8\uC18C</button></div></form>` : u.id !== S.st.user.id ? `<div class="btn-row tight" style="margin-top:10px"><button class="mini" data-act="uiSetAcc" data-arg="${u.id}">\uBE44\uBC00\uBC88\uD638 \uB2E4\uC2DC \uC815\uD558\uAE30</button>
          <button class="mini" data-act="userActive" data-arg="${u.id}|${Number(u.active) ? 0 : 1}">${Number(u.active) ? "\uACC4\uC815 \uB044\uAE30" : "\uACC4\uC815 \uCF1C\uAE30"}</button></div>` : '<p class="muted small" style="margin:6px 0 0">\uB0B4 \uACC4\uC815</p>'}
      </div>`).join("")}`;
    },
    community: (args) => communityScreen(args),
    post: (args) => postScreen(args),
    guide: () => guide.view(),
    me: () => meScreen()
  };
  var legal = (list) => `<div class="card legal">${list.map(([h, t]) => `<h3>${h}</h3><p class="pre">${esc(t)}</p>`).join("")}</div>`;
  var PUBLIC = {
    manual: async () => manualScreen(),
    links: async () => linksScreen(),
    privacy: async () => legal(PRIVACY),
    terms: async () => legal(TERMS),
    async install() {
      let addr = { lan: [], current: location.origin };
      try {
        addr = await api("/address");
      } catch {
      }
      const list = addr.lan.length ? addr.lan : [addr.current];
      const steps = (arr) => `<ol class="plain-list">${arr.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      return `<div class="card"><h3>\uC571 \uC8FC\uC18C</h3>
        <p class="muted small" style="margin:0 0 10px">\uD734\uB300\uD3F0\xB7\uD0DC\uBE14\uB9BF\uC774 \uC13C\uD130\uC640 \uAC19\uC740 \uC640\uC774\uD30C\uC774\uC5D0 \uC5F0\uACB0\uB418\uC5B4 \uC788\uC5B4\uC57C \uD574\uC694.</p>
        ${list.map((u) => `<div class="invite"><code>${esc(u)}</code><button class="mini" data-act="copy" data-arg="${esc(u)}">\uBCF5\uC0AC</button></div>`).join("")}</div>
      <button type="button" class="btn full-btn" data-install>\uD648 \uD654\uBA74\uC5D0 \uC571 \uCD94\uAC00</button>
      <div class="card"><h3>\uC544\uC774\uD3F0</h3>${steps(INSTALL.iphone)}</div>
      <div class="card"><h3>\uC548\uB4DC\uB85C\uC774\uB4DC</h3>${steps(INSTALL.android)}</div>
      <p class="muted small">\uC774\uB807\uAC8C \uCD94\uAC00\uD558\uBA74 \uC571 \uC544\uC774\uCF58\uC774 \uD648 \uD654\uBA74\uC5D0 \uC0DD\uAE30\uACE0, \uC8FC\uC18C\uCC3D \uC5C6\uC774 \uC571\uCC98\uB7FC \uC5F4\uB824\uC694. \uC13C\uD130 \uC548\uC5D0\uC11C \uC4F0\uB294 http \uC8FC\uC18C\uB85C\uB294 \uD654\uBA74 \uC800\uC7A5(\uC624\uD504\uB77C\uC778 \uC0AC\uC6A9)\uC740 \uB418\uC9C0 \uC54A\uC544\uC694. \uC9D1\uC5D0\uC11C\uB3C4 \uC4F0\uB824\uBA74 \uD074\uB77C\uC6B0\uB4DC\uD615(https)\uC73C\uB85C \uC62C\uB824 \uC8FC\uC138\uC694.</p>`;
    }
  };
  function permMatrix(users) {
    const staff = users.filter((u) => u.role !== "parent" && Number(u.active));
    const teachers = staff.filter((u) => u.role === "teacher");
    if (!teachers.length) return `<div class="card"><h3>\uBA54\uB274\uBCC4 \uAD8C\uD55C</h3><p class="muted small" style="margin:0">\uC120\uC0DD\uB2D8 \uACC4\uC815\uC744 \uBA3C\uC800 \uB9CC\uB4E4\uBA74 \uBA54\uB274\uB9C8\uB2E4 \uB4E4\uC5B4\uC62C \uC0AC\uB78C\uC744 \uACE0\uB97C \uC218 \uC788\uC5B4\uC694.</p></div>`;
    const role = { admin: "\uAD00\uB9AC\uC790", teacher: "\uC120\uC0DD\uB2D8" };
    return `<form class="card form perm-card" data-form="perms">
      <h3>${ic("key")} \uBA54\uB274\uBCC4 \uAD8C\uD55C</h3>
      <p class="muted small" style="margin:0">\uBA54\uB274\uB9C8\uB2E4 \uB4E4\uC5B4\uC62C \uC218 \uC788\uB294 \uC120\uC0DD\uB2D8\uC744 \uCCB4\uD06C\uD574\uC694. \uCCB4\uD06C\uD558\uC9C0 \uC54A\uC740 \uBA54\uB274\uB294 \uADF8 \uC120\uC0DD\uB2D8 \uD654\uBA74\uC5D0\uC11C \uBCF4\uC774\uC9C0 \uC54A\uC544\uC694. \uAD00\uB9AC\uC790\uB294 \uBAA8\uB4E0 \uBA54\uB274\uC5D0 \uB4E4\uC5B4\uAC08 \uC218 \uC788\uC5B4\uC694.</p>
      ${teachers.map((u) => `<input type="hidden" name="t:${u.id}" value="1">`).join("")}
      <div class="perm-wrap"><table class="perm-table">
        <thead><tr><th scope="col">\uBA54\uB274</th>${staff.map((u) => `<th scope="col"><b>${esc(u.name)}</b><small>${role[u.role]}</small>${u.role === "teacher" ? `<button type="button" class="perm-all" data-act="permCol" data-arg="${u.id}">\uC804\uCCB4</button>` : ""}</th>`).join("")}</tr></thead>
        <tbody>${PERM_LIST.map(([k, l, d]) => `<tr><th scope="row"><b>${l}</b><small>${d}</small></th>${staff.map((u) => `<td>${u.role === "admin" ? `<input type="checkbox" checked disabled aria-label="${esc(u.name)} ${l} (\uAD00\uB9AC\uC790\uB294 \uD56D\uC0C1 \uAC00\uB2A5)">` : `<input type="checkbox" name="p:${u.id}:${k}" ${permsOf(u).includes(k) ? "checked" : ""} aria-label="${esc(u.name)} ${l}">`}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="err form-err"></p>
      <button class="btn">\uAD8C\uD55C \uC800\uC7A5</button>
    </form>`;
  }
  function menuList(items) {
    return `<div class="card menu">${items.map(([href, icon, t, d]) => `<a class="menu-item" href="#/${href}"><span class="t-ico">${ic(icon)}</span><span class="grow"><b>${t}</b><small>${esc(d)}</small></span><span class="chev" aria-hidden="true">\u203A</span></a>`).join("")}</div>`;
  }
  async function communityScreen() {
    const ui = S.ui.comm ||= { topic: "", write: false };
    const posts = await api("/posts" + (ui.topic ? "?topic=" + encodeURIComponent(ui.topic) : ""));
    return `<p class="muted small">\uC13C\uD130 \uAC00\uC815\uACFC \uC120\uC0DD\uB2D8\uB9CC \uBCFC \uC218 \uC788\uC5B4\uC694. \uBCF4\uD638\uC790\uB294 \uB2C9\uB124\uC784\uC73C\uB85C \uBCF4\uC5EC\uC694.</p>
    <div class="chips">${["", ...TOPICS].map((t) => `<button data-act="commTopic" data-arg="${t}" aria-pressed="${ui.topic === t}">${t || "\uC804\uCCB4"}</button>`).join("")}</div>
    ${ui.write ? `<form class="card form" data-form="post">
        <div class="field"><label for="f-topic">\uC8FC\uC81C</label><select class="inp" id="f-topic" name="topic">${TOPICS.map((t) => `<option ${ui.topic === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        ${field("title", "\uC81C\uBAA9", { max: 60 })}
        <div class="field"><label for="f-pbody">\uB0B4\uC6A9</label><textarea class="inp" id="f-pbody" name="body" maxlength="2000" required placeholder="\uC774\uB984, \uD559\uAD50, \uC0AC\uC9C4\uCC98\uB7FC \uC544\uC774\uB97C \uC54C\uC544\uBCFC \uC218 \uC788\uB294 \uC815\uBCF4\uB294 \uBE7C\uACE0 \uC368 \uC8FC\uC138\uC694."></textarea></div>
        <p class="err form-err"></p>
        <div class="btn-row"><button class="btn">\uC62C\uB9AC\uAE30</button><button type="button" class="btn ghost" data-act="commWrite">\uCDE8\uC18C</button></div>
      </form>` : `<button class="btn full-btn" data-act="commWrite">${ic("plus")} \uC774\uC57C\uAE30 \uB098\uB204\uAE30</button>`}
    ${posts.length ? posts.map((p) => `<a class="card post-link ${p.hidden ? "dim" : ""}" href="#/post/${p.id}">
        <div class="row-between"><span class="chip acc">${esc(p.topic)}</span>${p.hidden ? '<span class="chip">\uC228\uAE40</span>' : ""}</div>
        <h3>${esc(p.title)}</h3><p class="clamp">${esc(p.body)}</p>
        <div class="post-foot"><span>${esc(p.author)}</span><span>${fmtDate(p.created_at)}</span><span class="grow"></span><span>\uACF5\uAC10 ${p.likes}</span><span>\uB313\uAE00 ${p.comments}</span></div>
      </a>`).join("") : empty("\uC544\uC9C1 \uAE00\uC774 \uC5C6\uC5B4\uC694. \uCCAB \uC774\uC57C\uAE30\uB97C \uB0A8\uACA8 \uC8FC\uC138\uC694.")}`;
  }
  async function postScreen(args) {
    const id = Number(args[0]);
    const [posts, comments] = await Promise.all([api("/posts"), api(`/posts/${id}/comments`)]);
    const p = posts.find((x) => x.id === id);
    if (!p) return empty("\uAE00\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC5B4\uC694. \uC9C0\uC6CC\uC84C\uAC70\uB098 \uC228\uACA8\uC9C4 \uAE00\uC77C \uC218 \uC788\uC5B4\uC694.");
    const canDel = p.mine || isStaff();
    return `<article class="card">
      <div class="row-between"><span class="chip acc">${esc(p.topic)}</span>${p.hidden ? '<span class="chip">\uC228\uAE40</span>' : ""}</div>
      <h2 class="sub" style="margin-top:8px">${esc(p.title)}</h2>
      <div class="post-foot"><span>${esc(p.author)}</span><span>${fmtDate(p.created_at)}</span></div>
      <p class="pre">${esc(p.body)}</p>
      <div class="btn-row tight">
        <button class="mini" data-act="like" data-arg="${p.id}" aria-pressed="${p.liked}">\uACF5\uAC10 ${p.likes}</button>
        ${p.mine ? "" : `<button class="mini" data-act="report" data-arg="${p.id}|">\uC2E0\uACE0</button>`}
        ${canDel ? S.ui.delPost === p.id ? `<button class="mini warn" data-act="delPost" data-arg="${p.id}">\uC815\uB9D0 \uC9C0\uC6B0\uAE30</button>` : `<button class="mini" data-act="uiSet" data-arg="delPost|${p.id}">\uC9C0\uC6B0\uAE30</button>` : ""}
      </div>
    </article>
    <h3 class="sub">\uB313\uAE00 ${comments.length}\uAC1C</h3>
    ${comments.map((c) => `<div class="card comment ${c.hidden ? "dim" : ""}"><div class="post-foot"><b>${esc(c.author)}</b><span>${fmtDate(c.created_at)}</span>${c.hidden ? '<span class="chip">\uC228\uAE40</span>' : ""}</div>
      <p class="pre">${esc(c.body)}</p>
      <div class="btn-row tight">${c.mine ? "" : `<button class="mini" data-act="report" data-arg="${p.id}|${c.id}">\uC2E0\uACE0</button>`}${c.mine || isStaff() ? `<button class="mini" data-act="delComment" data-arg="${c.id}">\uC9C0\uC6B0\uAE30</button>` : ""}</div></div>`).join("")}
    ${p.hidden ? "" : `<form class="card form" data-form="comment"><input type="hidden" name="post" value="${p.id}">
      <div class="field"><label for="f-cbody">\uB313\uAE00 \uC4F0\uAE30</label><textarea class="inp" id="f-cbody" name="body" maxlength="1000" required placeholder="\uB530\uB73B\uD55C \uD55C\uB9C8\uB514\uB97C \uB0A8\uACA8 \uC8FC\uC138\uC694."></textarea></div>
      <p class="err form-err"></p><button class="btn">\uB313\uAE00 \uC62C\uB9AC\uAE30</button></form>`}`;
  }
  function meScreen() {
    const u = S.st.user;
    return `<div class="card"><h3>${esc(u.name)}</h3><p class="muted small" style="margin:0">\uC544\uC774\uB514 @${esc(u.username)} \xB7 ${{ admin: "\uAD00\uB9AC\uC790", teacher: "\uC120\uC0DD\uB2D8", parent: "\uBCF4\uD638\uC790" }[u.role]}</p></div>
    ${u.role === "parent" ? `<form class="card form" data-form="nickname"><h3>\uC774\uC57C\uAE30\uBC29 \uB2C9\uB124\uC784</h3>${field("nickname", "\uB2C9\uB124\uC784", { value: u.nickname || "", max: 12 })}<p class="err form-err"></p><button class="btn">\uC800\uC7A5</button></form>` : ""}
    <form class="card form" data-form="password"><h3>\uBE44\uBC00\uBC88\uD638 \uBC14\uAFB8\uAE30</h3>
      ${field("current", "\uC9C0\uAE08 \uBE44\uBC00\uBC88\uD638", { type: "password", auto: "current-password" })}
      ${field("next", "\uC0C8 \uBE44\uBC00\uBC88\uD638", { type: "password", hint: "8\uC790 \uC774\uC0C1", auto: "new-password" })}
      ${field("next2", "\uC0C8 \uBE44\uBC00\uBC88\uD638 \uD655\uC778", { type: "password", auto: "new-password" })}
      <p class="err form-err"></p><button class="btn">\uBC14\uAFB8\uAE30</button></form>
    <button class="btn ghost full-btn" data-act="logout">\uB85C\uADF8\uC544\uC6C3</button>`;
  }
  var PARENT = {
    async home() {
      const kids = S.st.children;
      const [news, notices, programs] = await Promise.all([api("/news"), api("/notices"), api("/programs")]);
      const open = programs.filter((p) => Number(p.open));
      const featured = open.find((p) => p.poster) || open[0];
      const others = open.filter((p) => p !== featured).slice(0, 4);
      const pinned = notices.find((n) => n.kind === "\uC911\uC694");
      const latest = notices.filter((n) => n !== pinned).slice(0, 4);
      const seat = (p) => p.capacity - p.approved - p.pending > 0 ? `<span class="chip acc">\uC811\uC218 \uC911</span>` : '<span class="chip">\uB300\uAE30 \uC811\uC218</span>';
      const arrival = kids.map((k) => {
        const a = news.arrivals.find((x) => x.child_id === k.id);
        const line = !a ? `<b>${esc(jo(k.name, "\uC740", "\uB294"))}</b> \uC544\uC9C1 \uC624\uB298 \uC13C\uD130 \uB3C4\uCC29 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694.` : a.status === "\uACB0\uC11D" ? `<b>${esc(jo(k.name, "\uC740", "\uB294"))}</b> \uC624\uB298 \uACB0\uC11D\uC73C\uB85C \uAE30\uB85D\uB410\uC5B4\uC694${a.reason ? ` (${esc(a.reason)})` : ""}.` : `<b>${esc(jo(k.name, "\uC774", "\uAC00"))}</b> \uC13C\uD130\uC5D0 \uB3C4\uCC29\uD588\uC5B4\uC694${a.checkin_time ? ` \xB7 ${a.checkin_time}` : ""}.`;
        return `<div class="card news"><span class="badge">${a && a.status !== "\uACB0\uC11D" ? ic("bell") : `<span aria-hidden="true">${k.avatar}</span>`}</span><div>${line}</div></div>`;
      }).join("");
      return `<section class="welcome"><h1>\uC548\uB155\uD558\uC138\uC694,<br><em>${esc(S.st.user.name)}</em> \uBCF4\uD638\uC790\uB2D8</h1><p>${fmtDay(S.st.today)} \xB7 \uC624\uB298\uB3C4 \uCC9C\uCC9C\uD788, \uD568\uAED8\uD574\uC694.</p></section>
      ${kids.length ? arrival : `<div class="card"><h3>\uC544\uC9C1 \uC5F0\uACB0\uB41C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694</h3><p class="muted small">\uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC\uB97C \uC785\uB825\uD558\uBA74 \uC544\uC774 \uC18C\uC2DD\uC744 \uBC1B\uC744 \uC218 \uC788\uC5B4\uC694.</p><a class="btn" href="#/link">\uCD08\uB300 \uCF54\uB4DC \uC785\uB825\uD558\uAE30</a></div>`}
      <div class="home-grid">
        <section class="card home-card" aria-labelledby="h-prog">
          <div class="row-between"><h2 id="h-prog">${ic("calendar")} \uD504\uB85C\uADF8\uB7A8 \uC548\uB0B4</h2>${featured ? seat(featured) : ""}</div>
          ${featured ? `<h3>${esc(featured.title)}</h3>${posterThumb(featured)}
            <div class="meta">${featured.audience ? `<span>${esc(featured.audience)}</span>` : ""}${featured.schedule ? `<span>${esc(featured.schedule)}</span>` : ""}</div>` : '<p class="muted">\uC0C8 \uD504\uB85C\uADF8\uB7A8\uC744 \uC900\uBE44\uD558\uACE0 \uC788\uC5B4\uC694.</p>'}
          <a class="btn full-btn" href="#/pprograms">\uC804\uCCB4 \uD504\uB85C\uADF8\uB7A8 \xB7 \uC218\uAC15\uC2E0\uCCAD</a>
        </section>
        <section class="card home-card" aria-labelledby="h-noti">
          <h2 id="h-noti">${ic("bell")} \uC8FC\uC694 \uACF5\uC9C0\uC0AC\uD56D</h2>
          ${pinned ? `<a class="pinned" href="#/notices"><span class="chip acc">\uC911\uC694</span><b>${esc(pinned.title)}</b></a>` : ""}
          ${latest.length ? `<div class="list">${latest.map((n) => `<a class="list-item" href="#/notices"><span class="chip">${n.kind}</span><span class="grow">${esc(n.title)}</span><span class="muted small">${fmtDate(n.created_at)}</span></a>`).join("")}</div>` : pinned ? "" : '<p class="muted small">\uC0C8 \uACF5\uC9C0\uAC00 \uC5C6\uC5B4\uC694.</p>'}
          <a class="btn ghost full-btn" href="#/notices">\uACF5\uC9C0 \uBAA8\uB450 \uBCF4\uAE30</a>
        </section>
      </div>
      ${others.length ? `<div class="section-head"><h2>\uBAA8\uC9D1 \uC911\uC778 \uD504\uB85C\uADF8\uB7A8</h2><a href="#/pprograms">\uBAA8\uB450 \uBCF4\uAE30</a></div>
      <div class="card"><div class="list">${others.map((p) => `<a class="list-item" href="#/pprograms">${seat(p)}<span class="grow"><b>${esc(p.title)}</b><small class="muted">${esc([p.audience, p.schedule].filter(Boolean).join(" \xB7 "))}</small></span><span aria-hidden="true">\u203A</span></a>`).join("")}</div></div>` : ""}
      <div class="section-head"><h2>\uBC14\uB85C \uAC00\uAE30</h2></div>
      <div class="tiles">
        <a class="tile" href="#/pprograms"><span class="t-ico">${ic("calendar")}</span>\uC218\uAC15\uC2E0\uCCAD<small>\uD504\uB85C\uADF8\uB7A8 \uC2E0\uCCAD\uACFC \uACB0\uACFC</small></a>
        <a class="tile" href="#/stamp"><span class="t-ico">${ic("star")}</span>\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C<small>\uC624\uB298\uC758 \uB3C4\uC7A5 \uCC0D\uAE30</small></a>
        <a class="tile" href="#/mood"><span class="t-ico">${ic("heart")}</span>\uB9C8\uC74C \uB3CC\uBD04<small>\uC624\uB298 \uB0B4 \uB9C8\uC74C \uCCB4\uD06C</small></a>
        <a class="tile" href="#/tips"><span class="t-ico">${ic("cards")}</span>\uC591\uC721 \uC0C1\uC2DD \uCE74\uB4DC<small>\uC18C\uD1B5\uBC95, \uCE6D\uCC2C\uBC95</small></a>
        <a class="tile" href="#/community"><span class="t-ico">${ic("chat")}</span>\uC774\uC57C\uAE30\uBC29<small>\uBCF4\uD638\uC790\uB07C\uB9AC \uB098\uB204\uAE30</small></a>
        <a class="tile" href="#/check"><span class="t-ico">${ic("clip")}</span>\uC131\uC7A5 \uAD00\uCC30 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8<small>3\uBD84, \uC800\uC7A5 \uC548 \uD568</small></a>
        <a class="tile" href="#/guide"><span class="t-ico">${ic("compass")}</span>\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774<small>\uC6E9\uC2AC\uB7EC \uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C</small></a>
      </div>
      <div class="btn-row"><a class="btn ghost" href="#/pconsult">${ic("talk")} \uC0C1\uB2F4 \uC2E0\uCCAD</a>${kids.length ? `<a class="btn ghost" href="#/kid">${ic("smile")} \uC544\uC774 \uD654\uBA74 \uC5F4\uAE30</a>` : ""}</div>
      ${linksStrip()}
      <footer class="home-foot">
        <div><h3>${esc(S.st.center)}</h3><p>\uC138\uC0C1\uC5D0 \uD558\uB791\uC744 \uB354\uD558\uAE30 \uD558\uB2E4</p></div>
        <div><h3>\uBC14\uB85C \uAC00\uAE30</h3><a href="#/pprograms">\uD504\uB85C\uADF8\uB7A8 \xB7 \uC218\uAC15\uC2E0\uCCAD</a><a href="#/notices">\uACF5\uC9C0\uC0AC\uD56D</a><a href="#/community">\uC774\uC57C\uAE30\uBC29</a><a href="#/install">\uD648 \uD654\uBA74\uC5D0 \uC571 \uCD94\uAC00</a></div>
        <div><h3>\uC0C1\uB2F4 \xB7 \uB3C4\uC6C0</h3><a href="#/pconsult">\uC13C\uD130 \uC0C1\uB2F4 \uC2E0\uCCAD</a><a href="tel:129">\uBCF4\uAC74\uBCF5\uC9C0\uC0C1\uB2F4\uC13C\uD130 129</a><a href="tel:109">\uC790\uC0B4\uC608\uBC29 \uC0C1\uB2F4\uC804\uD654 109</a><a href="#/privacy">\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68</a></div>
      </footer>`;
    },
    async notices() {
      const list = await api("/notices");
      return list.length ? list.map((n) => `<div class="card"><div class="row-between"><span class="chip ${n.kind === "\uC911\uC694" ? "acc" : ""}">${n.kind}</span><span class="muted small">${fmtDate(n.created_at)}</span></div>
      <h3 style="margin-top:8px">${esc(n.title)}</h3>${n.body ? `<p class="pre">${esc(n.body)}</p>` : ""}</div>`).join("") : empty("\uC544\uC9C1 \uACF5\uC9C0\uAC00 \uC5C6\uC5B4\uC694.");
    },
    async pprograms() {
      const kids = S.st.children;
      const list = await api("/programs");
      if (!kids.length) return empty("\uC544\uC774\uC640 \uC5F0\uACB0\uB41C \uB4A4\uC5D0 \uC2E0\uCCAD\uD560 \uC218 \uC788\uC5B4\uC694. \uB354\uBCF4\uAE30 \u2192 \uC544\uC774 \uC5F0\uACB0\uD558\uAE30\uC5D0\uC11C \uCD08\uB300 \uCF54\uB4DC\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.");
      return ssProgramCard(false) + (list.length ? list.map((p) => {
        const left = p.capacity - p.approved - p.pending;
        return `<div class="card prog"><h3>${esc(p.title)}</h3>${posterThumb(p)}${p.description ? `<p class="muted small">${esc(p.description)}</p>` : ""}
        <div class="meta">${p.audience ? `<span>${esc(p.audience)}</span>` : ""}${p.schedule ? `<span>${esc(p.schedule)}</span>` : ""}</div>
        <div class="small row-between"><span>${left > 0 ? `\uB0A8\uC740 \uC790\uB9AC ${left}\uBA85` : "\uC815\uC6D0\uC774 \uCC3C\uC5B4\uC694 \xB7 \uB300\uAE30 \uC2E0\uCCAD \uAC00\uB2A5"}</span><span>\uC815\uC6D0 ${p.capacity}\uBA85</span></div>
        <div class="bar"><i style="width:${Math.min(100, (p.approved + p.pending) / p.capacity * 100)}%"></i></div>
        ${kids.map((k) => {
          const m = p.mine.find((x) => x.child_id === k.id);
          const key = `${p.id}|${k.id}`;
          if (m) return `<div class="confirm"><div class="row-between"><b>${esc(k.name)} \xB7 ${{ pending: "\uC2E0\uCCAD\uD588\uC5B4\uC694, \uC120\uC0DD\uB2D8 \uD655\uC778 \uC911", approved: "\uC2B9\uC778\uB410\uC5B4\uC694", waitlist: "\uB300\uAE30 \uC911\uC774\uC5D0\uC694" }[m.status]}</b>
              <button class="mini" data-act="pcancel" data-arg="${m.id}">\uC2E0\uCCAD \uCDE8\uC18C</button></div>
              ${m.status === "approved" ? `<span class="small">\uCC38\uC5EC\uD574 \uBCF4\uB2C8 \uC5B4\uB560\uB098\uC694?</span><div class="seg">${[[3, "\uC88B\uC558\uC5B4\uC694"], [2, "\uBCF4\uD1B5\uC774\uC5D0\uC694"], [1, "\uC544\uC26C\uC6CC\uC694"]].map(([v, l]) => `<button data-act="rate" data-arg="${p.id}|${v}" aria-pressed="${p.myRating === v}">${l}</button>`).join("")}</div>` : ""}</div>`;
          if (S.parent.confirm === key) return `<div class="confirm"><b>${esc(k.name)}(\uC73C)\uB85C \u300C${esc(p.title)}\u300D\uC744(\uB97C) ${left > 0 ? "" : "\uB300\uAE30 "}\uC2E0\uCCAD\uD560\uAE4C\uC694?</b>
              <div class="btn-row"><button class="btn" data-act="papply" data-arg="${key}">${left > 0 ? "\uC2E0\uCCAD\uD558\uAE30" : "\uB300\uAE30 \uC2E0\uCCAD\uD558\uAE30"}</button><button class="btn ghost" data-act="pconfirm" data-arg="">\uCDE8\uC18C</button></div></div>`;
          return `<button class="btn ${left > 0 ? "" : "ghost"} full-btn" data-act="pconfirm" data-arg="${key}">${esc(k.name)} ${left > 0 ? "\uC2E0\uCCAD\uD558\uAE30" : "\uB300\uAE30 \uC2E0\uCCAD\uD558\uAE30"}</button>`;
        }).join("")}
      </div>`;
      }).join("") : empty("\uC9C0\uAE08 \uC2E0\uCCAD\uD560 \uC218 \uC788\uB294 \uD504\uB85C\uADF8\uB7A8\uC774 \uC5C6\uC5B4\uC694."));
    },
    mood() {
      const P = S.parent, m = MOODS.find((x) => x.k === P.mood);
      return `<div class="card"><h3>\uC624\uB298 \uB0B4 \uB9C8\uC74C \uB0A0\uC528\uB294?</h3><p class="muted small" style="margin:0 0 12px">\uC774 \uAE30\uB85D\uC740 \uC800\uC7A5\uD558\uC9C0 \uC54A\uC544\uC694. \uB098\uB9CC \uBCF4\uACE0 \uC9C0\uB098\uAC00\uC694.</p>
        <div class="weather">${MOODS.map((x) => `<button data-act="mood" data-arg="${x.k}" aria-pressed="${P.mood === x.k}">${weatherSvg(x.k)}${x.l}</button>`).join("")}</div>
        ${m ? `<p style="margin:14px 0 0">${m.m}</p>${["rain", "storm"].includes(m.k) ? `<a class="btn ghost full-btn" style="margin-top:12px" href="#/pconsult">\uC13C\uD130 \uC0C1\uB2F4 \uC2E0\uCCAD\uD558\uAE30</a>` : ""}` : ""}
      </div>
      <div class="card"><h3>3\uBD84 \uC228 \uACE0\uB974\uAE30</h3><p class="muted small" style="margin:0">\uC6D0\uC774 \uCEE4\uC9C8 \uB54C \uB4E4\uC774\uC26C\uACE0, \uC791\uC544\uC9C8 \uB54C \uB0B4\uC26C\uC5B4\uC694.</p>
        <div class="breath"><div class="circle${P.breathing ? " run" : ""}" id="breathCircle">${P.breathing ? "\uB4E4\uC774\uC26C\uC5B4\uC694" : "\uC900\uBE44"}</div>
        <button class="btn" data-act="breath">${P.breathing ? "\uBA48\uCD94\uAE30" : "\uC2DC\uC791\uD558\uAE30"}</button></div></div>
      <p class="muted small">\uB9C8\uC74C\uC774 \uB9CE\uC774 \uD798\uB4E4 \uB54C\uB294 \uC815\uC2E0\uAC74\uAC15\uC704\uAE30\uC0C1\uB2F4 109 (24\uC2DC\uAC04)\uC5D0 \uC804\uD654\uD560 \uC218 \uC788\uC5B4\uC694.</p>`;
    },
    tips() {
      const i = S.parent.tip, t = TIPS[i];
      return `<div class="tipcard"><span class="k">${t.k} \xB7 ${i + 1} / ${TIPS.length}</span><h3>${t.t}</h3><p>${t.p}</p><div class="ex">${t.ex}</div></div>
      <div class="btn-row"><button class="btn ghost" data-act="tip" data-arg="-1" ${i === 0 ? "disabled" : ""}>\uC774\uC804 \uCE74\uB4DC</button><button class="btn" data-act="tip" data-arg="1" ${i === TIPS.length - 1 ? "disabled" : ""}>\uB2E4\uC74C \uCE74\uB4DC</button></div>
      <p class="muted small">\uC13C\uD130 \uC120\uC0DD\uB2D8\uACFC \uC804\uBB38\uAC00\uAC00 \uAC80\uC218\uD55C \uCE74\uB4DC\uB9CC \uC62C\uB824\uC694.</p>`;
    },
    check() {
      const P = S.parent;
      if (P.showResult) {
        return `<div class="card"><h3>\uC601\uC5ED\uBCC4 \uACB0\uACFC</h3>${CHECK.map((c, di) => {
          const s = c.items.reduce((acc, _, ii) => acc + (P.check[di + "-" + ii] || 0), 0);
          const lv = s >= 3 ? ["o", "\uC804\uBB38\uAC00\uC640 \uC774\uC57C\uAE30\uD574 \uBCF4\uC2DC\uAE38 \uAD8C\uD574\uC694"] : s === 2 ? ["y", "\uC870\uAE08 \uB354 \uAD00\uC2EC\uC744 \uAC00\uC838 \uC8FC\uC138\uC694"] : ["g", "\uC9C0\uAE08\uCC98\uB7FC \uC9C0\uCF1C\uBD10 \uC8FC\uC138\uC694"];
          return `<div class="domain"><span class="light ${lv[0]}" aria-hidden="true"></span><div><b>${c.d}</b><br><span class="small">${lv[1]}</span></div></div>`;
        }).join("")}</div>
        <div class="disclaimer">\uC774 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8\uB294 \uC9C4\uB2E8 \uB3C4\uAD6C\uAC00 \uC544\uB2C8\uC5D0\uC694. \uC815\uD655\uD55C \uD3C9\uAC00\uB294 \uC804\uBB38 \uAC80\uC0AC\uB97C \uD1B5\uD574\uC11C\uB9CC \uD560 \uC218 \uC788\uC5B4\uC694. \uACB0\uACFC\uB294 \uC800\uC7A5\uB418\uC9C0 \uC54A\uC544\uC694. \uBB38\uD56D\uC740 \uC804\uBB38\uAC00 \uAC80\uC218 \uC804 \uCD08\uC548\uC774\uC5D0\uC694.</div>
        <div class="btn-row"><a class="btn" href="#/pconsult">\uC13C\uD130 \uC0C1\uB2F4 \uC2E0\uCCAD</a><a class="btn ghost" href="#/tips">\uC591\uC721 \uCE74\uB4DC \uBCF4\uAE30</a></div>
        <button class="btn ghost" data-act="checkReset">\uB2E4\uC2DC \uD558\uAE30</button>`;
      }
      const total = CHECK.reduce((acc, c) => acc + c.items.length, 0), answered = Object.keys(P.check).length;
      return `<div class="disclaimer">\uC0DD\uD65C \uC18D \uBAA8\uC2B5\uC744 \uB5A0\uC62C\uB9AC\uBA70 \uACE8\uB77C \uC8FC\uC138\uC694. \uC9C4\uB2E8 \uB3C4\uAD6C\uAC00 \uC544\uB2C8\uACE0, \uC800\uC7A5\uB418\uC9C0 \uC54A\uC544\uC694.</div>
      <div class="card">${CHECK.map((c, di) => `<p class="chip acc" style="margin:${di ? "14px" : "0"} 0 0">${c.d}</p>` + c.items.map((it, ii) => {
        const key = di + "-" + ii, v = P.check[key];
        return `<div class="ck-item"><p>${it}</p><div class="seg">${["\uAC70\uC758 \uC5C6\uC5B4\uC694", "\uAC00\uB054 \uC788\uC5B4\uC694", "\uC790\uC8FC \uC788\uC5B4\uC694"].map((l, vi) => `<button data-act="ck" data-arg="${key}:${vi}" aria-pressed="${v === vi}">${l}</button>`).join("")}</div></div>`;
      }).join("")).join("")}</div>
      <button class="btn" data-act="checkDone" ${answered < total ? "disabled" : ""}>${answered < total ? `${answered} / ${total} \uB2F5\uD588\uC5B4\uC694` : "\uACB0\uACFC \uBCF4\uAE30"}</button>`;
    },
    async pconsult() {
      const mine = await api("/consults");
      const kids = S.st.children;
      return `<form class="card form" data-form="consult"><h3>\uC0C1\uB2F4 \uC2E0\uCCAD</h3>
        ${kids.length ? `<div class="field"><label for="f-child">\uC544\uC774</label><select class="inp" id="f-child" name="child_id"><option value="">\uC120\uD0DD \uC548 \uD568</option>${kids.map((k) => `<option value="${k.id}">${esc(k.name)}</option>`).join("")}</select></div>` : ""}
        <div class="field"><label for="f-ctopic">\uC8FC\uC81C</label><select class="inp" id="f-ctopic" name="topic">${CONSULT_TOPICS.map((t) => `<option>${t}</option>`).join("")}</select></div>
        <div class="field"><label for="f-msg">\uD558\uACE0 \uC2F6\uC740 \uC774\uC57C\uAE30 <span class="hint">(\uC120\uD0DD)</span></label><textarea class="inp" id="f-msg" name="message" maxlength="1000" placeholder="\uD3B8\uD55C \uC2DC\uAC04\uB300\uB098 \uAD81\uAE08\uD55C \uC810\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694."></textarea></div>
        <p class="err form-err"></p><button class="btn">\uC2E0\uCCAD\uD558\uAE30</button></form>
      ${mine.length ? `<h3 class="sub">\uB0B4 \uC2E0\uCCAD</h3>` + mine.map((c) => `<div class="card"><div class="row-between"><span class="chip acc">${esc(c.topic)}</span><span class="chip">${c.status}</span></div>
        ${c.message ? `<p class="pre">${esc(c.message)}</p>` : ""}<span class="muted small">${fmtDate(c.created_at)} \uC2E0\uCCAD</span></div>`).join("") : ""}`;
    },
    link() {
      return `<form class="card form" data-form="link"><h3>\uC544\uC774 \uC5F0\uACB0\uD558\uAE30</h3>
      <p class="muted small" style="margin:0">\uC544\uC774\uAC00 \uB458 \uC774\uC0C1\uC774\uAC70\uB098 \uC0C8\uB85C \uB4F1\uB85D\uD588\uB2E4\uBA74, \uC13C\uD130\uC5D0\uC11C \uBC1B\uC740 \uCD08\uB300 \uCF54\uB4DC\uB97C \uC785\uB825\uD574 \uC8FC\uC138\uC694.</p>
      ${field("code", "\uCD08\uB300 \uCF54\uB4DC", { max: 20, ph: "\uC608: K7MP2QXA" })}<p class="err form-err"></p><button class="btn">\uC5F0\uACB0\uD558\uAE30</button></form>
      ${S.st.children.length ? `<div class="card"><h3>\uC5F0\uACB0\uB41C \uC544\uC774</h3>${S.st.children.map((k) => `<div class="row"><span class="avatar xs">${k.avatar}</span><b>${esc(k.name)}</b></div>`).join("")}</div>` : ""}`;
    },
    more() {
      return menuList([
        ["tips", "cards", "\uC591\uC721 \uC0C1\uC2DD \uCE74\uB4DC", "\uC18C\uD1B5\uBC95, \uCE6D\uCC2C\uBC95, \uC0DD\uD65C \uC9C0\uC6D0"],
        ["check", "clip", "\uC131\uC7A5 \uAD00\uCC30 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8", "\uC0DD\uD65C \uC18D \uBAA8\uC2B5 \uC0B4\uD3B4\uBCF4\uAE30, \uC800\uC7A5 \uC548 \uD568"],
        ["guide", "compass", "\uAC80\uC0AC \uACB0\uACFC \uAE38\uC7A1\uC774", "\uC6E9\uC2AC\uB7EC \uC810\uC218\uB97C \uC26C\uC6B4 \uB9D0\uB85C, \uC9C0\uC6D0\uACC4\uD68D \uB9CC\uB4E4\uAE30"],
        ["notices", "bell", "\uACF5\uC9C0", "\uC13C\uD130 \uC18C\uC2DD \uBAA8\uB450 \uBCF4\uAE30"],
        ["pconsult", "talk", "\uC0C1\uB2F4 \uC2E0\uCCAD", "\uC120\uC0DD\uB2D8\uACFC \uC774\uC57C\uAE30\uD558\uAE30"],
        ["kid", "smile", "\uC544\uC774 \uD654\uBA74 \uC5F4\uAE30", "\uD559\uC2B5, \uB180\uC774, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4"],
        ["link", "link", "\uC544\uC774 \uC5F0\uACB0\uD558\uAE30", "\uCD08\uB300 \uCF54\uB4DC \uC785\uB825"],
        ["links", "link", "\uD558\uB791 \uB9C1\uD06C \uBAA8\uC74C", "\uD648\uD398\uC774\uC9C0, \uCE74\uD398, \uBE14\uB85C\uADF8, \uC778\uC2A4\uD0C0\uADF8\uB7A8, \uC11C\uD3EC\uD130\uC988"],
        ["manual", "book", "\uC0AC\uC6A9 \uC548\uB0B4", "\uBCF4\uD638\uC790 \uBA54\uB274 \uC4F0\uB294 \uBC95, \uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C"],
        ["install", "tablet", "\uC571 \uC124\uCE58 \uC548\uB0B4", "\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\uD558\uAE30"],
        ["privacy", "clip", "\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68", "\uC5B4\uB5A4 \uC815\uBCF4\uB97C \uC5B4\uB5BB\uAC8C \uB2E4\uB8E8\uB294\uC9C0"],
        ["terms", "clip", "\uC774\uC6A9\uC57D\uAD00", "\uC774\uC57C\uAE30\uBC29 \uC774\uC6A9 \uC57D\uC18D \uD3EC\uD568"],
        ["me", "user", "\uB0B4 \uC815\uBCF4", "\uB2C9\uB124\uC784, \uBE44\uBC00\uBC88\uD638, \uB85C\uADF8\uC544\uC6C3"]
      ]);
    },
    community: (args) => communityScreen(args),
    post: (args) => postScreen(args),
    guide: () => guide.view(),
    me: () => meScreen()
  };
  TITLES.notices = "\uACF5\uC9C0";
  async function kidScreen(args) {
    const staff = isStaff();
    const K = S.kid;
    if (K.gate) {
      return { title: "\uC5B4\uB978 \uD655\uC778", html: `<form class="card form gate" data-form="gate"><h3>\uC5B4\uB978\uB9CC \uB098\uAC08 \uC218 \uC788\uC5B4\uC694</h3>
      <p class="muted">${K.gate.a} + ${K.gate.b} \uB294 \uC5BC\uB9C8\uC778\uAC00\uC694?</p>
      <div class="field"><label for="f-ans">\uB2F5</label><input class="inp" id="f-ans" name="ans" inputmode="numeric" autocomplete="off" required></div>
      <p class="err form-err"></p><div class="btn-row"><button class="btn">\uB098\uAC00\uAE30</button><button type="button" class="btn ghost" data-act="gateCancel">\uC544\uC774 \uD654\uBA74\uC73C\uB85C</button></div></form>` };
    }
    const [idArg, sub = "home"] = args;
    if (!idArg) {
      if (staff) {
        const kids2 = (await api("/children")).filter((k) => Number(k.active));
        return { title: "\uC13C\uD130\uC5D0 \uC654\uC5B4\uC694", html: `<p class="q-text">\uB0B4 \uC5BC\uAD74\uC744 \uB20C\uB7EC\uC694</p>${speakBtn("\uB0B4 \uC5BC\uAD74\uC744 \uCC3E\uC544\uC11C \uB20C\uB7EC\uC694")}
        ${kids2.length ? `<div class="kids-grid">${kids2.map((c) => `<button class="kid-face" data-act="kidCheckin" data-arg="${c.id}"><span class="avatar" aria-hidden="true">${c.avatar}</span>${esc(c.name)}</button>`).join("")}</div>` : empty("\uB4F1\uB85D\uB41C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694. \uC5B4\uB978 \uBA54\uB274\uB85C \uB098\uAC00\uC11C \uC544\uC774\uB97C \uBA3C\uC800 \uB4F1\uB85D\uD574 \uC8FC\uC138\uC694.")}` };
      }
      const kids = S.st.children;
      if (kids.length === 1) {
        location.replace("#/kid/" + kids[0].id + "/home");
        return { title: "", html: "" };
      }
      return { title: "\uB204\uAD6C\uC758 \uD654\uBA74\uC778\uAC00\uC694?", html: kids.length ? `<div class="kids-grid">${kids.map((c) => `<a class="kid-face" href="#/kid/${c.id}/home"><span class="avatar" aria-hidden="true">${c.avatar}</span>${esc(c.name)}</a>`).join("")}</div>` : empty("\uC5F0\uACB0\uB41C \uC544\uC774\uAC00 \uC5C6\uC5B4\uC694.") };
    }
    const id = Number(idArg);
    if (K.id !== id || !K.data) {
      Object.assign(K, { id, data: await api("/kid/" + id), qs: todaysQuestions(S.st.today), q: 0, tried: [], mem: null, welcome: K.welcomeFor === id });
    }
    const d = K.data, name = esc(d.child.name);
    const call = esc(jo(d.child.name, "\uC544", "\uC57C")), topic = esc(jo(d.child.name, "\uC740", "\uB294"));
    const title = { home: `\uC548\uB155, ${call}!`, mission: "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C", learn: "\uC624\uB298\uC758 \uD559\uC2B5", play: "\uB180\uC774\uD130", stickers: "\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4" }[sub] || "";
    let html = "";
    if (sub === "home") {
      const steps = [
        ["checkin", "\uC13C\uD130\uC5D0 \uC654\uC5B4\uC694", d.done.checkin, staff ? "\uB20C\uB7EC\uC11C \uCD9C\uC11D" : "\uC13C\uD130\uC5D0\uC11C \uCCB4\uD06C"],
        ["mission", "\uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C", d.done.mission, "\uD560 \uC77C \uBBF8\uC158"],
        ["learn", "\uC624\uB298\uC758 \uD559\uC2B5", d.done.quiz, "3\uBB38\uC81C"],
        ["play", "\uB180\uC774\uD130", d.done.play, "\uC9DD \uB9DE\uCD94\uAE30"],
        ["stickers", "\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4", false, `${d.stickers}\uAC1C`]
      ];
      html = `${K.welcome ? `<div class="feedback praise">${name}, \uBC18\uAC00\uC6CC\uC694! \uCD9C\uC11D\uD588\uC5B4\uC694.</div>` : ""}
      <div class="hello"><div class="avatar" aria-hidden="true">${d.child.avatar}</div><div><h2 class="kid-h">${call}, \uBC18\uAC00\uC6CC!</h2><span class="muted">\uC624\uB298\uB3C4 \uD558\uB098\uC529 \uD574 \uBCFC\uAE4C?</span></div></div>
      <div>${speakBtn(`${jo(d.child.name, "\uC544", "\uC57C")}, \uBC18\uAC00\uC6CC! \uC624\uB298 \uD560 \uC77C\uC740 \uB2E4\uC12F \uAC00\uC9C0\uC57C. \uD558\uB098, \uC13C\uD130\uC5D0 \uC654\uC5B4\uC694. \uB458, \uC2A4\uC2A4\uB85C \uD55C \uAC78\uC74C. \uC14B, \uC624\uB298\uC758 \uD559\uC2B5. \uB137, \uB180\uC774\uD130. \uB2E4\uC12F, \uCE6D\uCC2C \uC2A4\uD2F0\uCEE4.`)}</div>
      <p class="kid-label">\uC624\uB298 \uD560 \uC77C</p>
      ${steps.map((s, i) => {
        const href = s[0] === "checkin" ? staff && !s[2] ? "kid" : null : `kid/${id}/${s[0]}`;
        const inner = `<span class="num">${s[2] ? ic("check") : i + 1}</span><span>${s[1]}</span><span class="tag">${s[2] ? "\uD588\uC5B4\uC694" : s[3]}</span>`;
        return href ? `<a class="big step${s[2] ? " done" : ""}" href="#/${href}">${inner}</a>` : `<div class="big step${s[2] ? " done" : ""}">${inner}</div>`;
      }).join("")}
      ${staff ? `<a class="btn ghost full-btn" href="#/kid">\uB2E4\uC74C \uCE5C\uAD6C \uCD9C\uC11D\uD558\uAE30</a>` : ""}`;
    } else if (sub === "mission") {
      html = await ssKid(id, d);
    } else if (sub === "learn") {
      if (K.q >= K.qs.length) {
        html = `<div class="q-box center-text"><div class="slot full big-star" aria-hidden="true">${ic("star")}</div>
        <p class="q-text">\uC624\uB298 \uD559\uC2B5 \uB05D!</p><p>\uC138 \uBB38\uC81C\uB97C \uBAA8\uB450 \uD480\uC5C8\uC5B4\uC694.${K.quizSticker ? " \uC2A4\uD2F0\uCEE4\uB97C \uBC1B\uC558\uC5B4\uC694!" : ""}</p>
        ${speakBtn("\uC624\uB298 \uD559\uC2B5 \uB05D! \uC138 \uBB38\uC81C\uB97C \uBAA8\uB450 \uD480\uC5C8\uC5B4\uC694.")}
        <a class="btn big-btn" href="#/kid/${id}/play">\uB180\uC774\uD130 \uAC00\uAE30</a>
        <button class="btn ghost" data-act="kidRelearn">\uCC98\uC74C\uBD80\uD130 \uB2E4\uC2DC \uD480\uAE30</button></div>`;
      } else {
        const Q = K.qs[K.q], right = K.tried.includes(Q.ans), wrong = K.tried.some((i) => i !== Q.ans);
        html = `<div class="progress" aria-label="${K.q + 1}\uBC88\uC9F8 \uBB38\uC81C, \uBAA8\uB450 3\uBB38\uC81C">${K.qs.map((_, i) => `<i class="${i <= K.q ? "on" : ""}"></i>`).join("")}<span>${K.q + 1} / 3</span></div>
        <div class="q-box"><p class="q-text">${Q.q}</p>${speakBtn(Q.q)}${visual(Q.vis, wrong && !right)}
          <div class="opts">${Q.opts.map((o, i) => `<button class="big opt${right && i === Q.ans ? " right" : K.tried.includes(i) && i !== Q.ans ? " tried" : ""}" data-act="kidAnswer" data-arg="${i}" ${right ? "disabled" : ""}>${o}</button>`).join("")}</div>
          ${right ? `<div class="feedback praise">${Q.praise}</div><button class="btn big-btn" data-act="kidNext">${K.q < 2 ? "\uB2E4\uC74C \uBB38\uC81C" : "\uB05D\uB0B4\uAE30"}</button>` : wrong ? `<div class="feedback hint">\uB2E4\uC2DC \uD574 \uBCFC\uAE4C\uC694? ${Q.hint}</div>` : ""}
        </div>`;
      }
    } else if (sub === "play") {
      const m = K.mem || (K.mem = newMem());
      const done = m.got.length === 6;
      html = `<p class="q-text">\uAC19\uC740 \uBAA8\uC591\uC744 \uB450 \uAC1C\uC529 \uCC3E\uC544\uC694</p>${speakBtn("\uCE74\uB4DC\uB97C \uB450 \uC7A5\uC529 \uB4A4\uC9D1\uC5B4\uC11C \uAC19\uC740 \uBAA8\uC591\uC744 \uCC3E\uC544\uC694. \uCC9C\uCC9C\uD788 \uD574\uB3C4 \uAD1C\uCC2E\uC544\uC694.")}
      <div class="mem">${m.cards.map((c, i) => {
        const open = m.open.includes(i), got = m.got.includes(i);
        return `<button class="${got ? "got" : open ? "open" : ""}" data-act="flip" data-arg="${i}" aria-label="${open || got ? SHAPE_NAME[c] : "\uB4A4\uC9D1\uD78C \uCE74\uB4DC"}" ${got ? "disabled" : ""}>${open || got ? SHAPES[c] : ""}</button>`;
      }).join("")}</div>
      ${done ? `<div class="feedback praise">\uB2E4 \uCC3E\uC558\uC5B4\uC694! \uB05D\uAE4C\uC9C0 \uAE30\uC5B5\uD574\uC11C \uCC3E\uC558\uB124\uC694.${K.playSticker ? " \uC2A4\uD2F0\uCEE4\uB97C \uBC1B\uC558\uC5B4\uC694!" : ""}</div><button class="btn ghost" data-act="newMem">\uD55C \uBC88 \uB354 \uD558\uAE30</button>` : '<p class="muted small">\uC2DC\uAC04 \uC81C\uD55C\uC774 \uC5C6\uC5B4\uC694. \uD2C0\uB824\uB3C4 \uCE74\uB4DC\uAC00 \uB2E4\uC2DC \uB4A4\uC9D1\uD790 \uBFD0\uC774\uC5D0\uC694.</p>'}`;
    } else {
      const n = Math.min(d.stickers % 10 === 0 && d.stickers ? 10 : d.stickers % 10, 10);
      html = `<p class="q-text">${name}\uC758 \uC2A4\uD2F0\uCEE4 ${d.stickers}\uAC1C</p>${speakBtn(`${jo(d.child.name, "\uC740", "\uB294")} \uC2A4\uD2F0\uCEE4\uB97C ${d.stickers}\uAC1C \uBAA8\uC558\uC5B4\uC694. 10\uAC1C\uB97C \uBAA8\uC744 \uB54C\uB9C8\uB2E4 \uC120\uC0DD\uB2D8\uC774 \uC120\uBB3C\uC744 \uC918\uC694.`)}
      <div class="card"><div class="board">${Array.from({ length: 10 }, (_, i) => `<div class="slot${i < n ? " full" : ""}">${i < n ? ic("star") : ""}</div>`).join("")}</div></div>
      <p>10\uAC1C\uB97C \uBAA8\uC744 \uB54C\uB9C8\uB2E4 \uC120\uC0DD\uB2D8\uC774 \uC120\uBB3C\uC744 \uC918\uC694.</p>
      <p class="muted small">\uCD9C\uC11D, \uD559\uC2B5, \uB180\uC774\uB97C \uD558\uBA74 \uD558\uB8E8\uC5D0 \uD55C \uBC88\uC529 \uC2A4\uD2F0\uCEE4\uAC00 \uC0DD\uACA8\uC694. \uC120\uC0DD\uB2D8\uB3C4 \uC2A4\uD2F0\uCEE4\uB97C \uC904 \uC218 \uC788\uC5B4\uC694.</p>`;
    }
    return { title, html, current: sub };
  }
  function newMem() {
    const c = ["circle", "circle", "tri", "tri", "star", "star"];
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return { cards: c, open: [], got: [], lock: false };
  }
  async function refreshKid() {
    S.kid.data = await api("/kid/" + S.kid.id);
  }
  var ACTIONS = {
    retry() {
      S.st = null;
      render(true);
    },
    speak: (a) => speak(a),
    async copy(a) {
      try {
        await navigator.clipboard.writeText(a);
        toast("\uBCF5\uC0AC\uD588\uC5B4\uC694");
      } catch {
        toast(`\uCF54\uB4DC: ${a}`);
      }
    },
    uiSet(a) {
      const [k, v] = a.split("|");
      S.ui[k] = v ? Number(v) : null;
      render();
    },
    async logout() {
      await api("/logout", { method: "POST", body: {} });
      guide.clear();
      S.st = null;
      S.ui = {};
      S.kid = {};
      location.hash = "#/";
      render(true);
    },
    async att(a) {
      const [cid, st] = a.split("|");
      const ui = S.ui.att;
      const cur = document.querySelector(`[data-act="att"][data-arg="${cid}|${st}"]`)?.getAttribute("aria-pressed") === "true";
      await api("/attendance", { method: "PUT", body: { date: ui.date, program_id: Number(ui.program), child_id: Number(cid), status: cur ? "" : st } });
      render();
    },
    progForm(a) {
      S.ui.prog.form = a === "new" ? "new" : a ? Number(a) : null;
      render();
    },
    progOpen(a) {
      S.ui.prog.open = S.ui.prog.open === Number(a) ? null : Number(a);
      render();
    },
    async posterOpen(a) {
      const p = (await api("/programs" + (isStaff() ? "?all=1" : ""))).find((x) => x.id === Number(a));
      if (!p?.poster) return;
      closePoster();
      const d = document.createElement("dialog");
      d.className = "poster-view";
      d.innerHTML = `<button type="button" class="btn">\uB2EB\uAE30</button><img src="${esc(posterSrc(p))}" alt="${esc(p.title)} \uD3EC\uC2A4\uD130">`;
      d.querySelector("button").addEventListener("click", closePoster);
      d.addEventListener("click", (e) => {
        if (e.target === d) closePoster();
      });
      d.addEventListener("close", () => d.remove());
      document.body.append(d);
      d.showModal();
    },
    async progToggle(a) {
      const p = (await api("/programs?all=1")).find((x) => x.id === Number(a));
      await api("/programs/" + a, { method: "PATCH", body: { ...p, open: !Number(p.open) } });
      toast(Number(p.open) ? "\uBAA8\uC9D1\uC744 \uB9C8\uAC10\uD588\uC5B4\uC694" : "\uB2E4\uC2DC \uC2E0\uCCAD\uC744 \uBC1B\uC544\uC694");
      render();
    },
    async enroll(a) {
      const [id, st] = a.split("|");
      await api("/enrollments/" + id, { method: "PATCH", body: { status: st } });
      toast({ approved: "\uC2B9\uC778\uD588\uC5B4\uC694", waitlist: "\uB300\uAE30\uB85C \uBC14\uAFE8\uC5B4\uC694", cancelled: "\uCDE8\uC18C\uD588\uC5B4\uC694" }[st]);
      render();
    },
    async noticeDel(a) {
      await api("/notices/" + a, { method: "DELETE", body: {} });
      S.ui.delNotice = null;
      toast("\uACF5\uC9C0\uB97C \uC9C0\uC6E0\uC5B4\uC694");
      render();
    },
    async invite(a) {
      const r = await api(`/children/${a}/invite`, { method: "POST", body: {} });
      toast(`\uC0C8 \uCD08\uB300 \uCF54\uB4DC: ${r.code}`);
      render();
    },
    async giveSticker(a) {
      await api(`/children/${a}/sticker`, { method: "POST", body: {} });
      toast("\uCE6D\uCC2C \uC2A4\uD2F0\uCEE4\uB97C \uC92C\uC5B4\uC694");
    },
    kidEdit(a) {
      S.ui.kids.edit = a ? Number(a) : null;
      render();
    },
    async kidActive(a) {
      const [id, v] = a.split("|");
      await api("/children/" + id, { method: "PATCH", body: { active: v === "1" } });
      render();
    },
    async consultStatus(a) {
      const [id, st] = a.split("|");
      await api("/consults/" + id, { method: "PATCH", body: { status: st } });
      render();
    },
    async moderate(a) {
      const [id, action] = a.split("|");
      await api("/moderation/" + id, { method: "POST", body: { action } });
      toast(action === "hide" ? "\uC228\uACBC\uC5B4\uC694" : "\uADF8\uB300\uB85C \uB450\uC5C8\uC5B4\uC694");
      render();
    },
    permCol(a) {
      const boxes = [...document.querySelectorAll(`input[name^="p:${a}:"]`)];
      const on = !boxes.every((b) => b.checked);
      boxes.forEach((b) => b.checked = on);
    },
    uiSetAcc(a) {
      S.ui.acc.pw = a ? Number(a) : null;
      render();
    },
    async userActive(a) {
      const [id, v] = a.split("|");
      await api("/users/" + id, { method: "PATCH", body: { active: v === "1" } });
      render();
    },
    commTopic(a) {
      S.ui.comm.topic = a;
      render();
    },
    commWrite() {
      S.ui.comm.write = !S.ui.comm.write;
      render();
    },
    async like(a) {
      await api(`/posts/${a}/like`, { method: "POST", body: {} });
      render();
    },
    async report(a) {
      const [pid, cid] = a.split("|");
      await api(`/posts/${pid}/report`, { method: "POST", body: { comment_id: cid ? Number(cid) : null } });
      toast("\uC2E0\uACE0\uD588\uC5B4\uC694. \uC120\uC0DD\uB2D8\uC774 \uD655\uC778\uD560\uAC8C\uC694.");
    },
    async delPost(a) {
      await api("/posts/" + a, { method: "DELETE", body: {} });
      S.ui.delPost = null;
      toast("\uAE00\uC744 \uC9C0\uC6E0\uC5B4\uC694");
      go("community");
    },
    async delComment(a) {
      await api("/comments/" + a, { method: "DELETE", body: {} });
      render();
    },
    pconfirm(a) {
      S.parent.confirm = a || null;
      render();
    },
    async papply(a) {
      const [pid, cid] = a.split("|");
      const r = await api(`/programs/${pid}/apply`, { method: "POST", body: { child_id: Number(cid) } });
      S.parent.confirm = null;
      toast(r.status === "waitlist" ? "\uB300\uAE30 \uC2E0\uCCAD\uD588\uC5B4\uC694" : "\uC2E0\uCCAD\uD588\uC5B4\uC694. \uC120\uC0DD\uB2D8\uC774 \uD655\uC778\uD558\uBA74 \uC2B9\uC778\uB3FC\uC694");
      render();
    },
    async pcancel(a) {
      await api(`/enrollments/${a}/cancel`, { method: "POST", body: {} });
      toast("\uC2E0\uCCAD\uC744 \uCDE8\uC18C\uD588\uC5B4\uC694");
      render();
    },
    async rate(a) {
      const [pid, v] = a.split("|");
      await api(`/programs/${pid}/rate`, { method: "POST", body: { score: Number(v) } });
      toast("\uACE0\uB9C8\uC6CC\uC694. \uC120\uC0DD\uB2D8\uAED8 \uC804\uD560\uAC8C\uC694");
      render();
    },
    mood(a) {
      S.parent.mood = a;
      render();
    },
    breath() {
      S.parent.breathing = !S.parent.breathing;
      render();
      if (S.parent.breathing) {
        let inhale = true;
        breathTimer = setInterval(() => {
          inhale = !inhale;
          const c = $("breathCircle");
          if (c) c.textContent = inhale ? "\uB4E4\uC774\uC26C\uC5B4\uC694" : "\uB0B4\uC26C\uC5B4\uC694";
        }, 4e3);
      }
    },
    tip(a) {
      S.parent.tip = Math.max(0, Math.min(TIPS.length - 1, S.parent.tip + Number(a)));
      render();
    },
    ck(a) {
      const [k, v] = a.split(":");
      S.parent.check[k] = Number(v);
      render();
    },
    checkDone() {
      S.parent.showResult = true;
      render(true);
    },
    checkReset() {
      S.parent.check = {};
      S.parent.showResult = false;
      render(true);
    },
    async kidCheckin(a) {
      await api(`/kid/${a}/checkin`, { method: "POST", body: {} });
      S.kid = { welcomeFor: Number(a) };
      go(`kid/${a}/home`);
    },
    kidExit() {
      S.kid.gate = { a: 2 + Math.floor(Math.random() * 7), b: 3 + Math.floor(Math.random() * 6) };
      render(true);
    },
    gateCancel() {
      S.kid.gate = null;
      render(true);
    },
    async kidAnswer(a) {
      const K = S.kid, Q = K.qs[K.q], i = Number(a);
      if (!K.tried.includes(i)) K.tried.push(i);
      if (i === Q.ans) speak(Q.praise);
      render();
    },
    async kidNext() {
      const K = S.kid;
      K.q++;
      K.tried = [];
      if (K.q >= K.qs.length) {
        const r = await api(`/kid/${K.id}/sticker`, { method: "POST", body: { reason: "quiz" } });
        K.quizSticker = r.sticker;
        await refreshKid();
      }
      render(true);
    },
    kidRelearn() {
      S.kid.q = 0;
      S.kid.tried = [];
      S.kid.quizSticker = false;
      render(true);
    },
    async flip(a) {
      const K = S.kid, m = K.mem, i = Number(a);
      if (!m || m.lock || m.open.includes(i) || m.got.includes(i)) return;
      m.open.push(i);
      if (m.open.length === 2) {
        const [x, y] = m.open;
        if (m.cards[x] === m.cards[y]) {
          m.got.push(x, y);
          m.open = [];
          if (m.got.length === 6) {
            const r = await api(`/kid/${K.id}/sticker`, { method: "POST", body: { reason: "play" } });
            K.playSticker = r.sticker;
            await refreshKid();
          }
        } else {
          m.lock = true;
          setTimeout(() => {
            m.open = [];
            m.lock = false;
            render();
          }, 900);
        }
      }
      render();
    },
    newMem() {
      S.kid.mem = newMem();
      S.kid.playSticker = false;
      render();
    },
    ...guide.actions
  };
  var FORMS = {
    async setup(f) {
      if (f.password !== f.password2) throw new Error("\uBE44\uBC00\uBC88\uD638 \uD655\uC778\uC774 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
      await api("/setup", { method: "POST", body: f });
      S.st = null;
      location.hash = "#/attendance";
      render(true);
    },
    async login(f) {
      await api("/login", { method: "POST", body: f });
      S.st = null;
      S.ui = {};
      location.hash = "#/";
      render(true);
    },
    async signup(f) {
      if (f.password !== f.password2) throw new Error("\uBE44\uBC00\uBC88\uD638 \uD655\uC778\uC774 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
      await api("/signup", { method: "POST", body: { ...f, agree: f.agree === "on" } });
      S.st = null;
      location.hash = "#/home";
      render(true);
      toast("\uAC00\uC785\uD588\uC5B4\uC694. \uD658\uC601\uD574\uC694!");
    },
    async program(f, form) {
      const body = { ...f, capacity: Number(f.capacity), open: form.querySelector("[name=open]").checked };
      delete body.poster;
      delete body.removePoster;
      const file = form.querySelector("[name=poster]").files[0];
      const image = file ? await shrinkImage(file) : null;
      let id = f.id;
      if (id) await api("/programs/" + id, { method: "PATCH", body });
      else {
        id = (await api("/programs", { method: "POST", body })).id;
        form.querySelector("[name=id]").value = id;
      }
      if (image) await api(`/programs/${id}/poster`, { method: "PUT", body: { data: image } });
      else if (f.removePoster) await api(`/programs/${id}/poster`, { method: "DELETE", body: {} });
      S.ui.prog.form = null;
      toast("\uC800\uC7A5\uD588\uC5B4\uC694");
      render();
    },
    async notice(f) {
      await api("/notices", { method: "POST", body: f });
      toast("\uACF5\uC9C0\uB97C \uC62C\uB838\uC5B4\uC694");
      render();
    },
    async child(f) {
      await api("/children", { method: "POST", body: f });
      S.ui.kids.avatar = AVATARS[(AVATARS.indexOf(f.avatar) + 1) % AVATARS.length];
      toast(`${f.name} \uB4F1\uB85D\uD588\uC5B4\uC694`);
      render();
    },
    async childEdit(f) {
      await api("/children/" + f.id, { method: "PATCH", body: f });
      S.ui.kids.edit = null;
      toast("\uC800\uC7A5\uD588\uC5B4\uC694");
      render();
    },
    async user(f) {
      await api("/users", { method: "POST", body: f });
      toast("\uACC4\uC815\uC744 \uB9CC\uB4E4\uC5C8\uC5B4\uC694");
      render();
    },
    async perms(f) {
      const ids = Object.keys(f).filter((k) => k.startsWith("t:")).map((k) => k.slice(2));
      for (const id of ids) {
        const perms = PERM_LIST.map(([k]) => k).filter((k) => f[`p:${id}:${k}`]);
        await api("/users/" + id, { method: "PATCH", body: { perms } });
      }
      toast("\uBA54\uB274 \uAD8C\uD55C\uC744 \uC800\uC7A5\uD588\uC5B4\uC694");
      render();
    },
    async resetPw(f) {
      await api(`/users/${f.id}/password`, { method: "POST", body: { password: f.password } });
      S.ui.acc.pw = null;
      toast("\uBE44\uBC00\uBC88\uD638\uB97C \uBC14\uAFE8\uC5B4\uC694");
      render();
    },
    async post(f) {
      await api("/posts", { method: "POST", body: f });
      S.ui.comm.write = false;
      toast("\uC62C\uB838\uC5B4\uC694");
      render(true);
    },
    async comment(f) {
      await api(`/posts/${f.post}/comments`, { method: "POST", body: { body: f.body } });
      render();
    },
    async nickname(f) {
      await api("/me", { method: "PATCH", body: f });
      S.st = null;
      toast("\uC800\uC7A5\uD588\uC5B4\uC694");
      render();
    },
    async password(f) {
      if (f.next !== f.next2) throw new Error("\uC0C8 \uBE44\uBC00\uBC88\uD638 \uD655\uC778\uC774 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
      await api("/me/password", { method: "POST", body: f });
      toast("\uBE44\uBC00\uBC88\uD638\uB97C \uBC14\uAFE8\uC5B4\uC694");
      render();
    },
    async consult(f) {
      await api("/consults", { method: "POST", body: { ...f, child_id: f.child_id ? Number(f.child_id) : null } });
      toast("\uC0C1\uB2F4\uC744 \uC2E0\uCCAD\uD588\uC5B4\uC694. \uC120\uC0DD\uB2D8\uC774 \uC5F0\uB77D\uB4DC\uB9B4\uAC8C\uC694");
      render(true);
    },
    async link(f) {
      await api("/me/link-child", { method: "POST", body: f });
      S.st = null;
      toast("\uC544\uC774\uC640 \uC5F0\uACB0\uD588\uC5B4\uC694");
      render(true);
    },
    async gate(f) {
      const g = S.kid.gate;
      if (Number(f.ans) !== g.a + g.b) throw new Error("\uB2F5\uC774 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
      S.kid = {};
      go(isStaff() ? "attendance" : "home");
    }
  };
  var CHANGES = {
    attDate(el) {
      S.ui.att.date = el.value || S.st.today;
      render();
    },
    attProgram(el) {
      S.ui.att.program = Number(el.value);
      render();
    },
    async attReason(el) {
      const ui = S.ui.att;
      await api("/attendance", { method: "PUT", body: { date: ui.date, program_id: Number(ui.program), child_id: Number(el.dataset.child), status: el.dataset.status, reason: el.value } });
      toast("\uC0AC\uC720\uB97C \uC800\uC7A5\uD588\uC5B4\uC694");
    },
    repPeriod(el) {
      S.ui.rep.period = el.value;
      render();
    }
  };
  Object.assign(STAFF, SS_STAFF);
  Object.assign(PARENT, SS_PARENT);
  Object.assign(ACTIONS, SS_ACTIONS, MAN_ACTIONS);
  Object.assign(FORMS, SS_FORMS);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const fn = ACTIONS[b.dataset.act];
    if (!fn) return;
    e.preventDefault();
    try {
      b.setAttribute("aria-busy", "true");
      await fn(b.dataset.arg ?? "");
    } catch (err) {
      if (err.status === 401) {
        S.st = null;
        render(true);
      } else toast(err.message);
    } finally {
      b.removeAttribute("aria-busy");
    }
  });
  document.addEventListener("submit", async (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const fn = FORMS[form.dataset.form];
    const errEl = form.querySelector(".form-err");
    const btn = form.querySelector("button:not([type=button])");
    if (errEl) errEl.textContent = "";
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      if (btn) btn.disabled = true;
      await fn(data, form);
    } catch (err) {
      if (errEl) errEl.textContent = err.message;
      else toast(err.message);
      if (btn) btn.disabled = false;
    }
  });
  document.addEventListener("change", async (e) => {
    const el = e.target;
    if (guide.bind(el, true)) return;
    const fn = CHANGES[el.dataset.change];
    if (fn) {
      try {
        await fn(el);
      } catch (err) {
        toast(err.message);
      }
    }
  });
  document.addEventListener("input", (e) => {
    guide.bind(e.target, false);
  });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
  render(true);
})();
