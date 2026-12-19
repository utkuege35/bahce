// ===== KART HAREKET RAPORU (stok kartı ve hizmet/gider kalemi için "muavin" benzeri döküm) =====
// Stok Listesi'nde bir stoğa veya Hizmet / Gider Kalemleri'nde bir kalem/gruba FARE SAĞ TUŞU → "Kart Hareket Raporu".
(function(){
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const tl=n=>(typeof para==='function'?para(n):Number(n).toLocaleString('tr-TR',{minimumFractionDigits:2}));
  const mk=n=>Number(n).toLocaleString('tr-TR',{maximumFractionDigits:3});
  const yerel=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
  const TUR={devir:'Devir',giris:'Alım',alis_iade:'Alış İade',transfer_giris:'Transfer Giriş',transfer_cikis:'Transfer Çıkış',satis:'Satış',satis_sarfiyat:'Satış (reçeteden)',
    odenmez:'Ödenmez',odenmez_sarfiyat:'Ödenmez (reçeteden)',ikram:'İkram',ikram_sarfiyat:'İkram (reçeteden)',hasar:'Hasar',hasar_sarfiyat:'Hasar (reçeteden)',atik:'Atık',atik_sarfiyat:'Atık (reçeteden)',
    cikis:'Çıkış',uretim:'Üretim',uretim_sarfiyat:'Üretim Sarfiyatı',gider:'Gider'};
  const cariAd=id=>{const c=typeof cariListesi!=='undefined'?cariListesi.find(x=>x.id===id):null;return c?c.ad:'';};
  const bilgi=(m,t)=>{if(typeof bil==='function')bil(m,t);else alert(m);};
  let S=null; // {tip,id,ad,satirlar,...}

  // ---------- sağ tuş menüsü ----------
  let menu=null;
  function menuKapat(){if(menu){menu.remove();menu=null;}}
  function hedefBul(e){
    const tr=e.target.closest&&e.target.closest('tr[onclick^="stokGoruntule("]');
    if(tr){const m=/stokGoruntule\('([^']+)'\)/.exec(tr.getAttribute('onclick'));if(m)return{tip:'stok',id:m[1]};}
    const row=e.target.closest&&e.target.closest('#gider-kalem-tree .tree-row');
    if(row){const m=/giderKalemGoruntule\('([^']+)'\)/.exec(row.innerHTML);if(m)return{tip:'gider',id:m[1]};}
    return null;
  }
  document.addEventListener('contextmenu',e=>{
    const h=hedefBul(e);if(!h){menuKapat();return;}
    e.preventDefault();menuKapat();
    menu=document.createElement('div');
    menu.style.cssText=`position:fixed;z-index:99999;left:${Math.min(e.clientX,innerWidth-230)}px;top:${Math.min(e.clientY,innerHeight-60)}px;background:var(--beyaz);border:1px solid var(--border);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.35);padding:5px;min-width:210px`;
    menu.innerHTML=`<div style="padding:9px 12px;font-size:13px;cursor:pointer;border-radius:7px;color:var(--yazi)" onmouseover="this.style.background='var(--krem2)'" onmouseout="this.style.background=''">📒 Kart Hareket Raporu</div>`;
    menu.firstChild.onclick=()=>{menuKapat();kartRaporAc(h.tip,h.id);};
    document.body.appendChild(menu);
  });
  document.addEventListener('click',menuKapat);
  document.addEventListener('scroll',menuKapat,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){menuKapat();raporKapat();}});

  // ---------- rapor penceresi ----------
  function raporKapat(){document.getElementById('kart-rapor-kaplama')?.remove();S=null;}
  window.kartRaporKapat=raporKapat;
  window.kartRaporAc=function(tip,id){
    raporKapat();
    let ad='',altBilgi='';
    if(tip==='stok'){const s=stoklar.find(x=>x.id===id);if(!s)return;ad=s.ad;const b=birimler.find(x=>x.id===s.birim_id);altBilgi=`Stok kartı${s.kod?' · '+s.kod:''}${b?' · Birim: '+b.kisaltma:''}`;}
    else{const g=giderKalemleri.find(x=>x.id===id);if(!g)return;ad=g.ad;altBilgi=(g.tip==='grup'?'Hizmet / gider grubu (altındaki tüm kalemler dahil)':'Hizmet / gider kalemi')+(g.kod?' · '+g.kod:'');}
    S={tip,id,ad,satirlar:[]};
    const d=new Date();
    const depoSec=tip==='stok'?`<select id="kr-depo" onchange="kartRaporYukle()" style="font-size:12px;padding:6px 8px;border:1px solid var(--border);border-radius:6px;background:var(--beyaz)"><option value="">Tüm depolar</option>${(typeof depolar!=='undefined'?depolar:[]).map(x=>`<option value="${x.id}">${esc(x.ad)}</option>`).join('')}</select>`:'';
    document.body.insertAdjacentHTML('beforeend',`<div id="kart-rapor-kaplama" style="position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:2vh 2vw" onclick="if(event.target===this)kartRaporKapat()">
      <div style="background:var(--beyaz);color:var(--yazi);border:1px solid var(--border);border-radius:14px;width:100%;max-width:1400px;height:92vh;display:flex;flex-direction:column;overflow:hidden">
        <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <div style="flex:1;min-width:220px"><div style="font-size:16px;font-weight:600">📒 ${esc(ad)} — Kart Hareket Raporu</div><div style="font-size:11px;color:var(--yazi3);margin-top:2px">${esc(altBilgi)}</div></div>
          <label style="font-size:12px;color:var(--yazi2)">Başlangıç</label><input type="date" id="kr-bas" value="${d.getFullYear()}-01-01" onchange="kartRaporYukle()" style="font-size:12px;padding:5px 8px;border:1px solid var(--border);border-radius:6px">
          <label style="font-size:12px;color:var(--yazi2)">Bitiş</label><input type="date" id="kr-bit" value="${yerel()}" onchange="kartRaporYukle()" style="font-size:12px;padding:5px 8px;border:1px solid var(--border);border-radius:6px">
          ${depoSec}
          <button class="btn sm sec" onclick="kartRaporExcel()">📤 Excel</button>
          <button class="btn sm" onclick="kartRaporKapat()">✕ Kapat</button>
        </div>
        <div id="kr-icerik" style="flex:1;overflow:auto"></div>
      </div></div>`);
    kartRaporYukle();
  };

  const th=(a,sag)=>`<th style="${sag?'text-align:right;':''}white-space:nowrap">${a}</th>`;
  const td=(a,sag,st)=>`<td style="${sag?'text-align:right;':''}white-space:nowrap;font-size:12px;${st||''}">${a}</td>`;
  const soluk='color:var(--yazi3)';

  async function chunkIn(tablo,sutunlar,idler){
    const o=[];for(let k=0;k<idler.length;k+=80){const {data}=await sb.from(tablo).select(sutunlar).in('id',idler.slice(k,k+80));(data||[]).forEach(x=>o.push(x));}return o;
  }

  window.kartRaporYukle=async function(){
    if(!S)return;
    const kutu=document.getElementById('kr-icerik');if(!kutu)return;
    const bas=document.getElementById('kr-bas').value,bit=document.getElementById('kr-bit').value;
    const my=S;kutu.innerHTML='<div class="bos" style="padding:2rem">Yükleniyor...</div>';
    try{
      if(S.tip==='stok')await stokRapor(kutu,bas,bit);else await giderRapor(kutu,bas,bit);
    }catch(err){if(S===my)kutu.innerHTML='<div class="bos" style="padding:2rem">Rapor okunamadı: '+esc(err.message||err)+'</div>';}
  };

  // ----- STOK -----
  async function stokRapor(kutu,bas,bit){
    const stok=stoklar.find(x=>x.id===S.id),iy=aktifIsyeri?.id;
    const depoId=document.getElementById('kr-depo')?.value||'';
    const ana=(typeof depolar!=='undefined'?depolar.find(d=>d.ana_depo):null);
    const veri=await sbSayfali(()=>sb.from('v_stok_hareketleri').select('*').eq('isyeri_id',iy).eq('stok_id',S.id).lte('tarih',bit).order('tarih').order('ts'));
    const uygun=veri.filter(r=>depoId?r.depo_id===depoId:!['trf_arti','trf_eksi'].includes(r.kolon)); // tüm depolarda transferler birbirini götürür
    let acilis=0;
    if(!depoId||(ana&&depoId===ana.id))acilis=parseFloat(stok.baslangic)||0;
    let devirM=acilis,devirT=0;
    const donem=[];
    uygun.forEach(r=>{
      const m=(parseFloat(r.temel_miktar)||0)*(r.isaret||0);
      if(bas&&r.tarih<bas){devirM+=m;devirT+=(parseFloat(r.tutar)||0)*(r.isaret||0);}else donem.push(r);
    });
    // belge / cari bilgisi
    const ek={};(await chunkIn('islemler','id,cari_id,aciklama,aciklama_not,fatura_id,irsaliye_id',donem.map(r=>r.id))).forEach(x=>ek[x.id]=x);
    const tb=birimler.find(b=>b.id===stok.birim_id);const bk=tb?.kisaltma||'';
    let bak=devirM;let tG=0,tC=0,tGt=0,tCt=0;
    const satirlar=donem.map(r=>{
      const mik=parseFloat(r.temel_miktar)||0,tut=parseFloat(r.tutar)||0,e=ek[r.id]||{};
      const gir=r.isaret>0?mik:0,cik=r.isaret<0?mik:0;
      bak+=gir-cik;tG+=gir;tC+=cik;if(r.isaret>0)tGt+=tut;else tCt+=tut;
      let tur=TUR[r.tur]||r.tur;
      if(r.tur==='giris'&&e.fatura_id)tur='Alış Faturası';else if(r.tur==='giris'&&e.irsaliye_id)tur='Alış İrsaliyesi';
      const urun=r.urun_id&&typeof urunler!=='undefined'?urunler.find(u=>u.id===r.urun_id)?.ad:'';
      return {Tarih:r.tarih,Hareket:tur,Depo:(typeof depolar!=='undefined'?depolar.find(d=>d.id===r.depo_id)?.ad:'')||'',BelgeNo:r.belge_no||'',
        Cari:cariAd(e.cari_id),Aciklama:[urun?'Ürün: '+urun:'',r.satir_not||e.aciklama_not||''].filter(Boolean).join(' · '),Giris:gir,Cikis:cik,Bakiye:bak,Tutar:tut,Isaret:r.isaret};
    });
    S.satirlar=satirlar;S.excel=()=>[{Tarih:bas,Hareket:'DEVİR',Giriş:'',Çıkış:'',Bakiye:+devirM.toFixed(3),Tutar:+devirT.toFixed(2)}].concat(satirlar.map(r=>({Tarih:r.Tarih,Hareket:r.Hareket,Depo:r.Depo,'Belge No':r.BelgeNo,Cari:r.Cari,Açıklama:r.Aciklama,Giriş:+r.Giris.toFixed(3),Çıkış:+r.Cikis.toFixed(3),Bakiye:+r.Bakiye.toFixed(3),Tutar:+r.Tutar.toFixed(2)})))
      .concat([{Hareket:'TOPLAM',Giriş:+tG.toFixed(3),Çıkış:+tC.toFixed(3),Bakiye:+bak.toFixed(3)}]);
    S.dosya='stok_kart_'+stok.ad;
    kutu.innerHTML=`<table style="width:100%;border-collapse:collapse"><thead style="position:sticky;top:0;z-index:2;background:var(--krem2)"><tr>
      ${th('Tarih')}${th('Hareket')}${th('Depo')}${th('Belge No')}${th('Cari')}${th('Açıklama')}${th('Giriş ('+esc(bk)+')',1)}${th('Çıkış ('+esc(bk)+')',1)}${th('Bakiye ('+esc(bk)+')',1)}${th('Tutar',1)}</tr></thead>
      <tbody>
        <tr style="background:var(--krem);font-weight:600">${td(esc(bas||'—'))}${td('DEVİR')}<td colspan="4" style="${soluk};font-size:11px">${bas?'Başlangıçtan önceki bakiye':'Açılış'}</td>${td('',1)}${td('',1)}${td(mk(devirM),1)}${td(devirT?tl(devirT):'',1)}</tr>
        ${satirlar.map(r=>`<tr style="border-bottom:1px solid var(--krem2)">${td(r.Tarih)}${td(esc(r.Hareket))}${td(esc(r.Depo))}${td(esc(r.BelgeNo))}${td(esc(r.Cari))}<td style="font-size:12px;${soluk};max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.Aciklama)}">${esc(r.Aciklama)}</td>
          ${td(r.Giris?mk(r.Giris):'',1,'color:var(--yesil)')}${td(r.Cikis?mk(r.Cikis):'',1,'color:#c62828')}${td(mk(r.Bakiye),1,'font-weight:600'+(r.Bakiye<-0.0005?';color:#c62828':''))}${td(tl(r.Tutar),1)}</tr>`).join('')||`<tr><td colspan="10" class="bos">Bu aralıkta hareket yok</td></tr>`}
      </tbody>
      <tfoot style="position:sticky;bottom:0;background:var(--krem2);font-weight:700"><tr><td colspan="6" style="padding:8px 10px;font-size:12px">TOPLAM (${satirlar.length} hareket)</td>${td(mk(tG),1)}${td(mk(tC),1)}${td(mk(bak),1)}<td style="text-align:right;font-size:12px">Giriş ${tl(tGt)} · Çıkış ${tl(tCt)}</td></tr></tfoot></table>`;
  }

  // ----- HİZMET / GİDER KALEMİ -----
  async function giderRapor(kutu,bas,bit){
    const ids=new Set([S.id]);let ekle=true;
    while(ekle){ekle=false;giderKalemleri.forEach(g=>{if(g.ust_id&&ids.has(g.ust_id)&&!ids.has(g.id)){ids.add(g.id);ekle=true;}});}
    const liste=[...ids],iy=aktifIsyeri?.id;
    const adi=id=>giderKalemleri.find(g=>g.id===id)?.ad||'';
    const [islem,isci]=await Promise.all([
      sbSayfali(()=>sb.from('islemler').select('*').eq('isyeri_id',iy).or('silindi.is.null,silindi.eq.false').in('gider_kalem_id',liste).lte('tarih',bit).order('tarih').order('ts')),
      sbSayfali(()=>sb.from('isci_belge_satirlari').select('*').eq('isyeri_id',iy).in('gider_kalem_id',liste).lte('tarih',bit).order('tarih').order('sira')).catch(()=>[])
    ]);
    const hepsi=[];
    islem.filter(i=>['gider','giris'].includes(i.tur)).forEach(i=>hepsi.push({Tarih:i.tarih,Tur:i.fatura_id?'Alış Faturası':'Gider',Kalem:adi(i.gider_kalem_id),BelgeNo:i.belge_no||'',Cari:cariAd(i.cari_id),Aciklama:i.aciklama_not||i.satir_not||'',Tutar:parseFloat(i.tutar)||0,Kdv:parseFloat(i.kdv_tutar)||0}));
    isci.forEach(i=>hepsi.push({Tarih:i.tarih,Tur:'İşçilik',Kalem:i.kalem_ad||adi(i.gider_kalem_id),BelgeNo:'',Cari:i.kisi_ad||'',Aciklama:i.aciklama||'',Tutar:parseFloat(i.tutar)||0,Kdv:0}));
    hepsi.sort((a,b)=>a.Tarih<b.Tarih?-1:a.Tarih>b.Tarih?1:0);
    let devir=0;const donem=[];
    hepsi.forEach(r=>{if(bas&&r.Tarih<bas)devir+=r.Tutar+r.Kdv;else donem.push(r);});
    let kum=devir,tT=0,tK=0;
    const satirlar=donem.map(r=>{tT+=r.Tutar;tK+=r.Kdv;kum+=r.Tutar+r.Kdv;return {...r,Toplam:r.Tutar+r.Kdv,Kum:kum};});
    const coklu=liste.length>1;
    S.satirlar=satirlar;S.dosya='kalem_kart_'+S.ad;
    S.excel=()=>satirlar.map(r=>({Tarih:r.Tarih,Tür:r.Tur,Kalem:r.Kalem,'Belge No':r.BelgeNo,'Cari / Kişi':r.Cari,Açıklama:r.Aciklama,Tutar:+r.Tutar.toFixed(2),KDV:+r.Kdv.toFixed(2),Toplam:+r.Toplam.toFixed(2),Kümülatif:+r.Kum.toFixed(2)}))
      .concat([{Tür:'TOPLAM',Tutar:+tT.toFixed(2),KDV:+tK.toFixed(2),Toplam:+(tT+tK).toFixed(2)}]);
    kutu.innerHTML=`<table style="width:100%;border-collapse:collapse"><thead style="position:sticky;top:0;z-index:2;background:var(--krem2)"><tr>
      ${th('Tarih')}${th('Tür')}${coklu?th('Kalem'):''}${th('Belge No')}${th('Cari / Kişi')}${th('Açıklama')}${th('Tutar (KDV hariç)',1)}${th('KDV',1)}${th('Toplam',1)}${th('Kümülatif',1)}</tr></thead>
      <tbody>
        ${devir?`<tr style="background:var(--krem);font-weight:600">${td(esc(bas))}${td('DEVİR')}<td colspan="${coklu?4:3}" style="${soluk};font-size:11px">Başlangıçtan önceki toplam</td>${td('',1)}${td('',1)}${td('',1)}${td(tl(devir),1)}</tr>`:''}
        ${satirlar.map(r=>`<tr style="border-bottom:1px solid var(--krem2)">${td(r.Tarih)}${td(esc(r.Tur))}${coklu?td(esc(r.Kalem)):''}${td(esc(r.BelgeNo))}${td(esc(r.Cari))}<td style="font-size:12px;${soluk};max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.Aciklama)}">${esc(r.Aciklama)}</td>${td(tl(r.Tutar),1)}${td(r.Kdv?tl(r.Kdv):'',1)}${td(tl(r.Toplam),1,'font-weight:500')}${td(tl(r.Kum),1,'font-weight:600')}</tr>`).join('')||`<tr><td colspan="10" class="bos">Bu aralıkta hareket yok</td></tr>`}
      </tbody>
      <tfoot style="position:sticky;bottom:0;background:var(--krem2);font-weight:700"><tr><td colspan="${coklu?6:5}" style="padding:8px 10px;font-size:12px">TOPLAM (${satirlar.length} hareket)</td>${td(tl(tT),1)}${td(tl(tK),1)}${td(tl(tT+tK),1)}${td('',1)}</tr></tfoot></table>`;
  }

  window.kartRaporExcel=function(){
    if(!S||!S.excel){return;}
    const v=S.excel();if(v.length<2){bilgi('Aktarılacak hareket yok','err');return;}
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(v),'Kart Hareketi');
    XLSX.writeFile(wb,`${S.dosya.replace(/[\\/:*?"<>|]/g,'_')}_${yerel()}.xlsx`);
  };
})();
