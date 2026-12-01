    const TET_DATES = {
      1940:'1940-02-08',1941:'1941-01-27',1942:'1942-02-15',1943:'1943-02-05',1944:'1944-01-25',1945:'1945-02-13',1946:'1946-02-02',1947:'1947-01-22',1948:'1948-02-10',1949:'1949-01-29',
      1950:'1950-02-17',1951:'1951-02-06',1952:'1952-01-27',1953:'1953-02-14',1954:'1954-02-03',1955:'1955-01-24',1956:'1956-02-12',1957:'1957-01-31',1958:'1958-02-18',1959:'1959-02-08',
      1960:'1960-01-28',1961:'1961-02-15',1962:'1962-02-05',1963:'1963-01-25',1964:'1964-02-13',1965:'1965-02-02',1966:'1966-01-21',1967:'1967-02-09',1968:'1968-01-30',1969:'1969-02-17',
      1970:'1970-02-06',1971:'1971-01-27',1972:'1972-02-15',1973:'1973-02-03',1974:'1974-01-23',1975:'1975-02-11',1976:'1976-01-31',1977:'1977-02-18',1978:'1978-02-07',1979:'1979-01-28',
      1980:'1980-02-16',1981:'1981-02-05',1982:'1982-01-25',1983:'1983-02-13',1984:'1984-02-02',1985:'1985-02-20',1986:'1986-02-09',1987:'1987-01-29',1988:'1988-02-17',1989:'1989-02-06',
      1990:'1990-01-27',1991:'1991-02-15',1992:'1992-02-04',1993:'1993-01-23',1994:'1994-02-10',1995:'1995-01-31',1996:'1996-02-19',1997:'1997-02-07',1998:'1998-01-28',1999:'1999-02-16',
      2000:'2000-02-05',2001:'2001-01-24',2002:'2002-02-12',2003:'2003-02-01',2004:'2004-01-22',2005:'2005-02-09',2006:'2006-01-29',2007:'2007-02-17',2008:'2008-02-07',2009:'2009-01-26',
      2010:'2010-02-14',2011:'2011-02-03',2012:'2012-01-23',2013:'2013-02-10',2014:'2014-01-31',2015:'2015-02-19',2016:'2016-02-08',2017:'2017-01-28',2018:'2018-02-16',2019:'2019-02-05',
      2020:'2020-01-25',2021:'2021-02-12',2022:'2022-02-01',2023:'2023-01-22',2024:'2024-02-10',2025:'2025-01-29',2026:'2026-02-17',2027:'2027-02-06',2028:'2028-01-26',2029:'2029-02-13',2030:'2030-02-02',2031:'2031-01-23',2032:'2032-02-11',2033:'2033-01-31',2034:'2034-02-19',2035:'2035-02-08',2036:'2036-01-28',2037:'2037-02-15',2038:'2038-02-04',2039:'2039-01-24',2040:'2040-02-12',2041:'2041-02-01',2042:'2042-01-22',2043:'2043-02-10',2044:'2044-01-30',2045:'2045-02-17'
    };

    const CAN = ['Canh','Tân','Nhâm','Quý','Giáp','Ất','Bính','Đinh','Mậu','Kỷ'];
    const CHI = ['Thân','Dậu','Tuất','Hợi','Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi'];
    const NAP_AM_30 = [
      'Hải Trung Kim — Hành Kim','Lư Trung Hỏa — Hành Hỏa','Đại Lâm Mộc — Hành Mộc','Lộ Bàng Thổ — Hành Thổ','Kiếm Phong Kim — Hành Kim',
      'Sơn Đầu Hỏa — Hành Hỏa','Giản Hạ Thủy — Hành Thủy','Thành Đầu Thổ — Hành Thổ','Bạch Lạp Kim — Hành Kim','Dương Liễu Mộc — Hành Mộc',
      'Tuyền Trung Thủy — Hành Thủy','Ốc Thượng Thổ — Hành Thổ','Tích Lịch Hỏa — Hành Hỏa','Tùng Bách Mộc — Hành Mộc','Trường Lưu Thủy — Hành Thủy',
      'Sa Trung Kim — Hành Kim','Sơn Hạ Hỏa — Hành Hỏa','Bình Địa Mộc — Hành Mộc','Bích Thượng Thổ — Hành Thổ','Kim Bạch Kim — Hành Kim',
      'Phú Đăng Hỏa — Hành Hỏa','Thiên Hà Thủy — Hành Thủy','Đại Trạch Thổ — Hành Thổ','Thoa Xuyến Kim — Hành Kim','Tang Đố Mộc — Hành Mộc',
      'Đại Khê Thủy — Hành Thủy','Sa Trung Thổ — Hành Thổ','Thiên Thượng Hỏa — Hành Hỏa','Thạch Lựu Mộc — Hành Mộc','Đại Hải Thủy — Hành Thủy'
    ];


function lunarInfo(dob, today) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dob)||dob>today) return null;
  const valid = s => { const d=new Date(s+'T00:00:00Z'); return !isNaN(d)&&d.toISOString().slice(0,10)===s; };
  if(!valid(dob)||!valid(today)) return null;
  const y=+dob.slice(0,4), cy=+today.slice(0,4);
  if(!TET_DATES[y]||!TET_DATES[cy]) return null;
  const ly=y-(dob<TET_DATES[y]?1:0), now=cy-(today<TET_DATES[cy]?1:0);
  return {year:ly,canChi:CAN[ly%10]+' '+CHI[ly%12],napAm:NAP_AM_30[Math.floor(((ly-1984)%60+60)%60/2)],age:now-ly+1,asOf:today};
}
function geometry(lm,w,h,hair=null){
  if(!Array.isArray(lm)||lm.length<468||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0) throw Error('Thiếu điểm mốc');
  const p=i=>{const a=lm[i];if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<0||a.x>1||a.y<0||a.y>1)throw Error('Điểm mốc ngoài ảnh');return {x:a.x*w,y:a.y*h};};
  const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), a=p(234),b=p(454),top=p(10),chin=p(152),gl=p(9),nose=p(2),e1=p(33),e2=p(263);
  const width=d(a,b),height=d(top,chin),eye=d(e1,e2);
  if(width<60||height<60||eye<20||!(top.y<gl.y&&gl.y<nose.y&&nose.y<chin.y))throw Error('Ảnh quá nhỏ hoặc góc chụp không phù hợp');
  if(Math.abs(e1.y-e2.y)/eye>0.15)throw Error('Đầu nghiêng; cần ảnh chính diện');
  const mid=p(1); if(Math.abs(d(mid,a)-d(mid,b))/width>0.22)throw Error('Mặt lệch góc; cần ảnh chính diện');
  const round=x=>Math.round(x*1000)/1000;
  let thirds=null;
  if(hair!==null){const hy=hair*h;if(!Number.isFinite(hy)||hy<0||hy>=gl.y)throw Error('Mốc chân tóc không hợp lệ');const total=chin.y-hy;const a=Math.round((gl.y-hy)/total*100),b=Math.round((nose.y-gl.y)/total*100);thirds=[a,b,100-a-b];}
  return {count:lm.length,faceWidthHeight:round(width/height),jawWidth:round(d(p(172),p(397))/width),noseWidth:round(d(p(129),p(358))/width),mouthWidth:round(d(p(61),p(291))/width),thirds,method:'2D; chân tóc xác nhận thủ công',lines:[hair,gl.y/h,nose.y/h,chin.y/h]};
}
function csvCell(v){let s=String(v??'');if(/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
if(typeof module!=='undefined')module.exports={lunarInfo,geometry,csvCell};
