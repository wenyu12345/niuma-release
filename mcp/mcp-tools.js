//@mcp-tools v2
//@minApp 2.13.64
//@note 牛马日记 · 外置 MCP 工具层。加工具改这个文件就行，不用重装 APK。
//@note 改完必须重新签名：cd latest && python3 sign_mcp.py  （不签的改动 App 一律拒载）
//@note 这里能直接调页面函数（S / computePay / upsertRecord / save / onHours …），
//@note 所以工时口径、夜班判定、个税台账跟 App 本体是同一份，不存在两套算法。
(function(){
  var H = window.MCPH;
  if(!H) throw new Error('页面太旧（<2.13.64），没有 MCPH 接口');

  function recOf(ds){
    var rs = S.records || [];
    for(var i = 0; i < rs.length; i++) if(rs[i].date === ds) return rs[i];
    return null;
  }
  function r1(n){ return Math.round(n * 10) / 10; }
  function md(ds){ return ds.slice(5).replace('-', '/'); }

  H.reg('read_week', '看本周',
    '用户问「这周干了多少」「这周上了几天班」「这周几个夜班」时用。返回周一到周日每天的班次和工时，今天以后的天标成未到，合计只算到今天。',
    {}, [], function(){
      var today = new Date();
      var dow = (today.getDay() + 6) % 7;                 // 周一 = 0
      var mon = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dow);
      var nmin = Number(payCfg().nightMin) || 8;
      var tds = ymd(today);
      var rows = [], sum = 0, nights = 0, worked = 0;
      for(var i = 0; i < 7; i++){
        var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
        var ds = ymd(d), r = recOf(ds);
        var h = r ? r1(onHours(r) + recAnnualH(r)) : 0;
        var ni = !!(r && isNightRec(r) && (Number(r.hours) || 0) >= nmin);
        if(ds <= tds){
          sum += h;
          if(h > 0) worked++;
          if(ni) nights++;
        }
        rows.push({ date: ds, week: H.wkOf(ds), shift: r ? r.shift : '',
                    hours: h, night: ni, future: ds > tds });
      }
      var left = rows.filter(function(x){ return x.future; });
      var say = '本周 ' + md(rows[0].date) + '~' + md(rows[6].date) + '：到目前已干 '
              + r1(sum) + 'h，出勤 ' + worked + ' 天，夜班 ' + nights + ' 天';
      if(left.length) say += '，还剩 ' + left.length + ' 天没到';
      return { ok: true, say: say,
               weekStart: rows[0].date, weekEnd: rows[6].date,
               hours: r1(sum), workDays: worked, nightDays: nights, days: rows };
    });
})();
