// ===== DARK MODE =====
(function(){
  const dk = localStorage.getItem('sv-dark');
  if(dk==='1'){document.body.classList.add('dark');}
})();
window.darkToggle=function(){
  const isDark=document.body.classList.toggle('dark');
  localStorage.setItem('sv-dark', isDark?'1':'0');
  const btn=document.getElementById('dark-toggle-btn');
  if(btn)btn.textContent=isDark?'☀️':'🌙';
};
// Sayfa yüklenince buton ikonunu ayarla — ikon, tıklanınca geçilecek
// modu gösterir (aydınlıktayken ay = karanlığa geç, karanlıktayken
// güneş = aydınlığa geç)
document.addEventListener('DOMContentLoaded',function(){
  const btn=document.getElementById('dark-toggle-btn');
  if(btn)btn.textContent=document.body.classList.contains('dark')?'☀️':'🌙';
});

// ===== MODALLARı BODY'E TAŞI =====
document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('.overlay').forEach(function(m){
    if(m.parentElement!==document.body){document.body.appendChild(m);}
  });
});

// ===== YARDIMCI FONKSİYONLAR =====
window.modalAc=function(id){
  const el=document.getElementById(id);
  if(!el)return;
  // Önceki açılışta "Görüntüle" modunda kaldıysa (alanlar kilitli, Kaydet gizli) yeni açılışta düzenleme moduna döndür
  if(el.querySelector('.modal-mod-chip')&&typeof modalMod==='function')modalMod(id,'duzenle');
  el.classList.add('open');
  document.body.style.overflow='hidden';
};
window.modalKapat=function(id){
  const el=document.getElementById(id);
  if(!el)return;
  el.classList.remove('open');
  document.body.style.overflow='';
};
document.addEventListener('click',function(e){
  if(e.target.classList.contains('overlay')&&e.target.classList.contains('open')){
    if(e.target.id!=='modal-onay')modalKapat(e.target.id);
  }
});

window.bil=function(msg,tip='ok'){
  let t=document.getElementById('_bildirim');
  if(!t){t=document.createElement('div');t.id='_bildirim';t.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);padding:10px 20px;border-radius:10px;font-size:13px;font-weight:500;z-index:99999;transition:opacity .3s;box-shadow:0 4px 16px rgba(0,0,0,.18)';document.body.appendChild(t);}
  t.textContent=msg;
  t.style.background=tip==='err'?'#c62828':tip==='uyari'?'#e65100':'#2d6a4f';
  t.style.color='#fff';t.style.opacity='1';t.style.display='block';
  clearTimeout(t._t);t._t=setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.style.display='none',400);},3000);
};

window.onay=function(mesaj,ikon='❓',tamamMetin='Tamam',iptalMetin='İptal'){
  return new Promise(resolve=>{
    const el=document.getElementById('modal-onay');
    if(!el){resolve(confirm(mesaj));return;}
    document.getElementById('onay-mesaj').innerHTML=mesaj;
    const ikonEl=document.getElementById('onay-ikon');if(ikonEl)ikonEl.textContent=ikon;
    const tamamBtn=document.getElementById('onay-tamam-btn');if(tamamBtn)tamamBtn.textContent=tamamMetin;
    const iptalBtn=document.getElementById('onay-iptal-btn');if(iptalBtn)iptalBtn.textContent=iptalMetin;
    el.classList.add('open');
    document.body.style.overflow='hidden';
    const temizle=()=>{el.classList.remove('open');document.body.style.overflow='';window._onayTamam=null;window._onayIptal=null;};
    window._onayTamam=()=>{temizle();resolve(true);};
    window._onayIptal=()=>{temizle();resolve(false);};
  });
};

window.para=function(sayi){
  return '₺'+parseFloat(sayi||0).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
};

window.bugun=function(){
  return new Date().toISOString().split('T')[0];
};

// ===== UYGULAMA =====
function uygulamaAc(){
  document.getElementById('giris-wrap').style.display='none';document.getElementById('uygulama').style.display='block';
  document.getElementById('kullanici-chip').textContent=(aktifKullanici.ad||'')+' '+(aktifKullanici.soyad||'');
  // İşyeri adını sub başlığa yaz
  const subEl=document.querySelector('.hdr .sub');
  if(subEl&&aktifIsyeri){subEl.textContent=aktifIsyeri.ad+(aktifSirket?' · '+aktifSirket.ad:'');}
  if(aktifKullanici.rol==='admin'){
    document.getElementById('nav-kullanicilar').style.display='';
    document.getElementById('nav-isyerleri')?.style && (document.getElementById('nav-isyerleri').style.display='');
    document.getElementById('nav-yetkiler')?.style && (document.getElementById('nav-yetkiler').style.display='');
    document.getElementById('nav-kul-yetkiler')?.style && (document.getElementById('nav-kul-yetkiler').style.display='');
    document.getElementById('nav-loglar')?.style && (document.getElementById('nav-loglar').style.display='');
    document.getElementById('nav-rapor-paylasim')?.style && (document.getElementById('nav-rapor-paylasim').style.display='');
    document.getElementById('nav-analiz')?.style && (document.getElementById('nav-analiz').style.display='');
    document.getElementById('nav-btn-utg-gonderdiklerim')?.style && (document.getElementById('nav-btn-utg-gonderdiklerim').style.display='none');
    ['btn-yeni-stok-grup','btn-yeni-stok','btn-stok-excel-yukle','btn-stok-cift-excel','btn-yeni-urun-grup','btn-yeni-urun','btn-yeni-yarimamul-grup','btn-yeni-yarimamul'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='';});
  }else{
    // Kullanıcılar ve Şirket&İşyerleri butonlarını gizle
    document.getElementById('nav-kullanicilar').style.display='none';
    const navIsy=document.getElementById('nav-isyerleri');if(navIsy)navIsy.style.display='none';
    const navYtk=document.getElementById('nav-yetkiler');if(navYtk)navYtk.style.display='none';
    const navKY=document.getElementById('nav-kul-yetkiler');if(navKY)navKY.style.display='none';
    const navLG=document.getElementById('nav-loglar');if(navLG)navLG.style.display='none';
    const navRP=document.getElementById('nav-rapor-paylasim');if(navRP)navRP.style.display='none';
    const navAN=document.getElementById('nav-analiz');if(navAN)navAN.style.display='none';
    // Yetki bazlı nav butonlarını göster/gizle — sadece yetkiVar() kullan
    const navMap={
      'islem_liste':'gp(\'islem-liste\')',
      'irsaliyeler':'gp(\'irsaliyeler\')', 'faturalar':'gp(\'faturalar\')', 'stok_islemleri':'gp(\'stok-islemleri\')', 'kasa_islemleri':'gp(\'kasa-islemleri\')',
      'depo_stok':'gp(\'depo-stok\')', 'stok_envanter':'gp(\'stok-envanter\')', 'kdv_tanimlari':'gp(\'kdv-tanimlari\')',
      'bagimsiz_raporlama':'gp(\'bagimsiz-raporlama\')',
      'stok':'gp(\'stok\')', 'stok_liste':'gp(\'stok-liste\')', 'urunler':'gp(\'urunler\')', 'urun_liste':'gp(\'urun-liste\')', 'yarimamuller':'gp(\'yarimamuller\')', 'ym_liste':'gp(\'ym-liste\')',
      'hizmetler':'gp(\'hizmetler\')', 'iscilik_kayitlari':'gp(\'iscilik\')', 'iscilik_raporu':'gp(\'iscilik-raporu\')', 'kasalar':'gp(\'kasalar\')',
      'cari':'gp(\'cari\')', 'birimler':'gp(\'birimler\')', 'alt_birimler':'gp(\'alt-birimler\')',
      'merkezler':'gp(\'merkezler\')', 'receteler':'gp(\'receteler\')', 'recete_normalize':'gp(\'recete-normalize\')', 'rapor':'gp(\'rapor\')', 'depolar':'gp(\'depolar\')', 'sayim_raporu':'gp(\'sayim-raporu\')', 'recete_kullanim_raporu':'gp(\'recete-kullanim-raporu\')', 'ym_sayim_ozeti':'gp(\'ym-sayim-ozeti\')', 'urun_teklifleri':'gp(\'urun-teklifleri\')', 'urun_teklif_gonder':'gp(\'urun-teklif-gonder\')'
    };
    const isyeriRoller=(aktifKullanici.isyeri_yetkiler||[]).map(y=>y.rol);
    if(isyeriRoller.includes('admin')||isyeriRoller.includes('yonetici')){
      if(navIsy)navIsy.style.display='';
    }
    // Yetkili olduğu ilk ekranı takip et — Panel gizlenirse oraya yönlendireceğiz
    let ilkGorunurSayfa=null;
    document.querySelectorAll('.nav button,.nav-grup-icerik button').forEach(btn=>{
      const oc=btn.getAttribute('onclick')||'';
      for(const [alan,gpc] of Object.entries(navMap)){
        if(oc.includes(gpc)){
          const yetki=yetkiVar(alan,'goruntule');
          btn.style.display=yetki?'':'none';
          if(yetki&&!ilkGorunurSayfa){
            const m=gpc.match(/'([^']+)'/);
            if(m)ilkGorunurSayfa=m[1];
          }
          break;
        }
      }
    });
    // Personel Kartları menüsü, Cari Kartları ile aynı yetkiyi kullanır
    document.querySelectorAll(".nav-grup-icerik button[onclick=\"gp('personel')\"]").forEach(b=>{b.style.display=yetkiVar('cari','goruntule')?'':'none';});
    // Tanımlar grubunu — içinde hiç yetkili alan yoksa gizle
    Array.from(document.querySelectorAll('.nav-grup')).reverse().forEach(grup=>{
      const gorunenBtnSayisi=grup.querySelectorAll(':scope > .nav-grup-icerik button:not([style*="none"])').length; // sadece grubun KENDİ içeriği sayılır (kendi başlık düğmesi değil)
      const baslik=grup.querySelector('.nav-grup-baslik');
      if(baslik)baslik.style.display=gorunenBtnSayisi>0?'':'none';
    });
    // "Gönderdiklerim" butonunun görünürlüğünü "Yeni Ürün/Reçete" ile eşitle
    const orijinalUtgBtn=document.querySelector(".nav button[onclick=\"gp('urun-teklif-gonder')\"]");
    const yeniUtgBtn=document.getElementById('nav-btn-utg-gonderdiklerim');
    if(orijinalUtgBtn&&yeniUtgBtn)yeniUtgBtn.style.display=orijinalUtgBtn.style.display;
    // Panel ekranı — sadece admin veya işyeri düzeyinde yönetici/admin
    // rolüne sahip kullanıcılar görsün. Diğerleri butonu göremesin ve
    // varsayılan açılış ekranı olarak Panel yerine yetkili oldukları
    // ilk ekrana yönlendirilsinler.
    const panelGorebilir=isyeriRoller.includes('admin')||isyeriRoller.includes('yonetici');
    const panelBtn=document.querySelector(".nav button[onclick=\"gp('panel')\"]");
    if(panelBtn)panelBtn.style.display=panelGorebilir?'':'none';
    if(!panelGorebilir&&ilkGorunurSayfa){
      setTimeout(()=>gp(ilkGorunurSayfa),0);
    }
  }
  baslat();
}

async function baslat(){
  document.getElementById('sync').textContent='⟳';document.getElementById('sync').className='sync load';
  // İşyeri bazlı filtre — herkes (admin dahil) sadece aktif işyerini çeker
  const isyFil=q=>q.or(`isyeri_id.eq.${aktifIsyeri?.id},isyeri_id.is.null`);
  const [b,s,u,ub,k,il,mz,gk,ilog,ks,dp,kdv]=await Promise.all([
    sb.from('birimler').select('*'),
    isyFil(sb.from('stoklar').select('*')).order('kod'),
    isyFil(sb.from('urunler').select('*')).order('kod'),
    sb.from('urun_bilesenleri').select('*'),
    sb.from('kullanicilar').select('*'),
    sbSayfali(()=>sb.from('islem_loglari').select('*').order('tarih',{ascending:false}).order('id')).then(data=>({data})).catch(()=>({data:null})),
    isyFil(sb.from('merkezler').select('*')).order('kod'),
    isyFil(sb.from('gider_kalemleri').select('*')).order('kod'),
    sbSayfali(()=>sb.from('islem_loglari').select('*').order('tarih',{ascending:false}).order('id')).then(data=>({data})).catch(()=>({data:null})),
    sb.from('kasalar').select('*').eq('isyeri_id',aktifIsyeri?.id).order('kod'), // kasalar işyeri bazlı (ortak kasa yok)
    isyFil(sb.from('depolar').select('*')).order('ad'),
    sb.from('kdv_oranlari').select('*').order('sira')
  ]);
  if(b.data)birimler=b.data;if(s.data)stoklar=s.data;if(u.data)urunler=u.data;
  if(ub.data)urunBilesenleri=ub.data;if(k.data)kullanicilar=k.data;if(il.data)islemLoglari=il.data;
  if(mz.data)merkezler=mz.data;if(gk.data)giderKalemleri=gk.data;if(ilog.data)islemLoglari=ilog.data;
  if(ks.data)kasalar_list=ks.data;if(dp.data)depolar=dp.data;if(kdv.data)kdvOranlari=kdv.data;
  // Yetki tablolarını yükle
  const [{data:ysData},{data:kysData}] = await Promise.all([
    sb.from('yetki_sablonlari').select('*').eq('aktif',true),
    sb.from('kullanici_yetki_sablonlari').select('*')
  ]);
  if(ysData)yetkiSablonlari=ysData;
  if(kysData)kullaniciYetkiSablonlari=kysData;

  // Hareketlerin tamamı artık tarayıcıya yüklenmez. Sadece stok bakiyeleri ve son alım fiyatları (veritabanı fonksiyonlarından) alınır;
  // Panel, İşlem Listesi, günlük listeler vb. ihtiyaç duydukları kısmı kendileri (filtreli, sayfalı) çeker.
  await stokBakiyeToplamYenile();
  document.getElementById('sync').textContent='● Canlı';document.getElementById('sync').className='sync ok';
  const stokK=sb.channel('stoklar-ch').on('postgres_changes',{event:'*',schema:'public',table:'stoklar'},async()=>{
    const {data}=await isyFil(sb.from('stoklar').select('*')).order('kod');if(data){stoklar=data;renderStoklar();kontolUyari();}
  }).subscribe();
  const urunK=sb.channel('urunler-ch').on('postgres_changes',{event:'*',schema:'public',table:'urunler'},async()=>{
    const {data}=await isyFil(sb.from('urunler').select('*')).order('kod');if(data){urunler=data;renderUrunler();}
  }).subscribe();
  let _islemOlayZamanlayici=null;
  const islemK=sb.channel('islemler-ch').on('postgres_changes',{event:'*',schema:'public',table:'islemler'},()=>{
    // Bir kayıt işlemi onlarca satır değiştirebilir; art arda gelen olaylar tek bir tazelemeye indirilir
    clearTimeout(_islemOlayZamanlayici);
    _islemOlayZamanlayici=setTimeout(async()=>{
      await stokBakiyeToplamYenile();
      renderPanel();kontolUyari();
      if(typeof renderStoklar==='function')renderStoklar();
    },800);
  }).subscribe();
  realtimeKanallar=[stokK,urunK,islemK];
  doldurBirimSecleri();doldurStokFil();doldurUrunFil();if(typeof doldurYariMamulFil==='function')doldurYariMamulFil();doldurIslemSecleri();doldurMerkezSecleri();if(typeof doldurDepoSecleri==='function')doldurDepoSecleri();
  await cariYukle();
  renderPanel();renderStoklar();renderUrunler();renderYariMamuller();renderBirimler();renderMerkezler();renderGiderKalemTree();renderKullanicilar();if(typeof renderIsyerleri==='function')renderIsyerleri();if(typeof renderDepolar==='function')renderDepolar();if(typeof renderKdvTanimlari==='function')renderKdvTanimlari();if(typeof yetkiButonlariUygula==='function')yetkiButonlariUygula();kontolUyari();
  // Satır listelerini cari yüklendikten sonra yenile
  ['ur-tarih','sy-tarih'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=bugun();});
  if(typeof syFisKontrol==='function')syFisKontrol();
  setTimeout(()=>{if(typeof sySatirRender==='function')sySatirRender();},200);
}

function doldurBirimSecleri(){
  const temel=birimler.filter(b=>b.temel!==false&&b.temel!=='false');
  ['sm-birim','um-birim'].forEach(id=>{const el=document.getElementById(id);if(!el)return;const c=el.value;el.innerHTML='<option value="">Seçin...</option>'+temel.map(b=>`<option value="${b.id}">${b.ad} (${b.kisaltma})</option>`).join('');if(c)el.value=c;});
  const abEl=document.getElementById('ab-temel');if(abEl){const c=abEl.value;abEl.innerHTML='<option value="">Seçin...</option>'+temel.map(b=>`<option value="${b.id}">${b.ad}</option>`).join('');if(c)abEl.value=c;}
}
function doldurStokFil(){
  const el=document.getElementById('stok-fil');if(!el)return;
  const gruplar=stoklar.filter(s=>s.tip==='grup');
  let fo='<option value="">Tüm stoklar</option>';
  gruplar.forEach(g=>{fo+=`<option value="${g.id}">${'—'.repeat((g.seviye||1)-1)} ${g.ikon||''} ${g.ad}</option>`;});
  el.innerHTML=fo;
}
function doldurUrunFilId(elId,maxSeviye,agacTip){
  const el=document.getElementById(elId);if(!el)return;
  const gruplar=urunler.filter(u=>u.tip==='grup'&&(!agacTip||(u.agac_tip||'urun')===agacTip)&&(!maxSeviye||(u.seviye||1)<=maxSeviye));
  let fo='<option value="">Tüm ürünler</option>';
  gruplar.forEach(g=>{fo+=`<option value="${g.id}">${'—'.repeat((g.seviye||1)-1)} ${g.ad}</option>`;});
  el.innerHTML=fo;
}
function doldurUrunFil(){doldurUrunFilId('urun-fil',null,'urun');}
function doldurYariMamulFil(){doldurUrunFilId('yarimamul-fil',1,'ara_urun');}
function doldurIslemSecleri(){
  const urEl=document.getElementById('ur-urun');
  if(urEl){const c=urEl.value;urEl.innerHTML='<option value="">Seçin...</option>'+urunler.filter(u=>u.tip==='urun'||u.tip==='ara_urun').map(u=>`<option value="${u.id}">[${u.kod}] ${u.ad} ${u.tip==='ara_urun'?'(Ara Ürün)':''}</option>`).join('');if(c)urEl.value=c;}
}

// Temel birim seçilince alt birimlerini de içeren varsayılan birim listesini doldurur
window._doldurVarsayilanBirim=function(elId,temelBirimId,seciliId){
  const el=document.getElementById(elId);if(!el)return;
  const list=temelBirimId?birimler.filter(b=>b.id===temelBirimId||b.temel_id===temelBirimId):birimler;
  el.innerHTML='<option value="">— Temel birim —</option>'+list.map(b=>`<option value="${b.id}"${b.id===seciliId?' selected':''}>${b.ad} (${b.kisaltma})</option>`).join('');
  if(seciliId)el.value=seciliId;
};
function doldurMerkezSecleri(){  // Stok modalı masraf merkezi
  const smEl=document.getElementById('sm-merkez');
  if(smEl){const c=smEl.value;smEl.innerHTML='<option value="">—</option>'+merkezler.filter(m=>m.tip==='masraf'&&m.aktif!==false).map(m=>`<option value="${m.id}">${m.ad}</option>`).join('');if(c)smEl.value=c;}
  // Ürün modalı gelir merkezi
  const umEl=document.getElementById('um-merkez');
  if(umEl){const c=umEl.value;umEl.innerHTML='<option value="">—</option>'+merkezler.filter(m=>m.tip==='gelir'&&m.aktif!==false).map(m=>`<option value="${m.id}">${m.ad}</option>`).join('');if(c)umEl.value=c;}
  // Gider kalemi modalı masraf merkezi
  const gkEl=document.getElementById('gk-merkez');
  if(gkEl){const c=gkEl.value;gkEl.innerHTML='<option value="">—</option>'+merkezler.filter(m=>m.tip==='masraf'&&m.aktif!==false).map(m=>`<option value="${m.id}">${m.ad}</option>`).join('');if(c)gkEl.value=c;}
}
window.navToggle=function(){
  const nav=document.getElementById('ana-nav');
  const overlay=document.getElementById('nav-overlay');
  nav.classList.toggle('nav-acik');
  overlay.classList.toggle('acik');
};
window.navKapat=function(){
  document.getElementById('ana-nav')?.classList.remove('nav-acik');
  document.getElementById('nav-overlay')?.classList.remove('acik');
};
window.navGrupToggle=function(btn){
  const icerik=btn.nextElementSibling;
  const acik=icerik.classList.toggle('acik');
  btn.classList.toggle('acik',acik);
};
// Yetki gerektiren yeni ekranlar: sayfa kimliği → yetki anahtarı. Menü gizlenmiş olsa bile doğrudan açılışı engeller.
const SAYFA_YETKI={'irsaliyeler':'irsaliyeler','faturalar':'faturalar','stok-islemleri':'stok_islemleri','kasa-islemleri':'kasa_islemleri','depo-stok':'depo_stok','stok-envanter':'stok_envanter','kdv-tanimlari':'kdv_tanimlari','iscilik':'iscilik_kayitlari','iscilik-raporu':'iscilik_raporu','personel':'cari','bagimsiz-raporlama':'bagimsiz_raporlama'};
window.gp=function(id){
  if(SAYFA_YETKI[id]&&typeof yetkiVar==='function'&&!yetkiVar(SAYFA_YETKI[id],'goruntule')){bil('Bu ekran için yetkiniz yok','err');return;}
  navKapat();
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav button').forEach(b=>b.classList.remove('active'));
  document.getElementById(id)?.classList.add('active');
  // Henüz yeni yapıya taşınmamış eski rapor ekranları için hareket listesi (açılırken bir kez yüklenir, yazımdan sonra bayatlar)
  if(['sayim-raporu','recete-kullanim-raporu','ym-sayim-ozeti','rapor','cari','personel'].includes(id)&&!window._legacyHazir&&typeof islemlerLegacyYukle==='function'){
    islemlerLegacyYukle().then(()=>{window._legacyHazir=true;gp(id);});
  }
  const navBtn=document.querySelector(`.nav button[onclick="gp('${id}')"]`);
  if(navBtn){
    navBtn.classList.add('active');
    const icerik=navBtn.closest('.nav-grup-icerik');
    if(icerik){icerik.classList.add('acik');icerik.previousElementSibling?.classList.add('acik');}
  }
  if(id==='panel')renderPanel();if(id==='stok')renderStoklar();if(id==='stok-liste')renderStokListesi();if(id==='urunler')renderUrunler();if(id==='urun-liste')renderUrunListesi();if(id==='yarimamuller')renderYariMamuller();if(id==='ym-liste')renderYmListesi();
  if(id==='receteler')renderReceteler();
  if(id==='recete-normalize'&&typeof receteNormalizeTipDegis==='function')receteNormalizeTipDegis();
  if(id==='kasalar')renderKasalar();
  if(id==='merkezler')renderMerkezler();
  if(id==='hizmetler')renderGiderKalemTree();
  if(id==='iscilik'&&typeof renderIscilik==='function')renderIscilik();
  if(id==='iscilik-raporu'&&typeof renderIscRapor==='function')renderIscRapor();
  if(id==='cari'||id==='personel')renderCari();if(id==='islem-liste')renderIslemListe();
  if(id==='depolar'&&typeof renderDepolar==='function')renderDepolar();
  if(id==='rapor')renderRapor();if(id==='kullanicilar')renderKullanicilar();if(id==='isyerleri'&&typeof renderIsyerleri==='function')renderIsyerleri();if(id==='yetkiler'&&typeof renderYetkiler==='function'){sablonYetkiTabloOlustur();renderYetkiler();}
  if(id==='kul-yetkiler'&&typeof renderKulYetkiler==='function')renderKulYetkiler();
  if(id==='sayim-raporu'){
    if(typeof doldurSayimRaporDepoSecimi==='function')doldurSayimRaporDepoSecimi();
    if(typeof renderSayimRaporu==='function')renderSayimRaporu();
  }
  if(id==='recete-kullanim-raporu'&&typeof doldurReceteKullanimDatalist==='function')doldurReceteKullanimDatalist();
  if(id==='ym-sayim-ozeti'){
    if(typeof doldurYmSayimOzetiDepoSecimi==='function')doldurYmSayimOzetiDepoSecimi();
    if(typeof renderYmSayimOzeti==='function')renderYmSayimOzeti();
  }
  if(id==='urun-teklifleri'&&typeof renderUrunTeklifleri==='function')renderUrunTeklifleri();
  if(id==='urun-teklif-gonderdiklerim'&&typeof renderUtgGonderdiklerim==='function')renderUtgGonderdiklerim();
  if(id==='irsaliyeler'&&typeof irsGorunumListe==='function')irsGorunumListe(typeof _aktifIrsTab!=='undefined'?_aktifIrsTab:'alis');
  if(id==='depo-stok'&&typeof renderDepoStok==='function')renderDepoStok(true);
  if(id==='stok-envanter'&&typeof envanterAc==='function')envanterAc();
  if(id==='bagimsiz-raporlama'&&typeof brAc==='function')brAc();
  if(id==='stok-islemleri'&&typeof skAcilis==='function')skAcilis();
  if(id==='kasa-islemleri'&&typeof kiAcilis==='function')kiAcilis();
  if(id==='kullanici-loglari'&&typeof renderLogEkrani==='function')renderLogEkrani(true);
  if(id==='rapor-paylasim'&&typeof rpAc==='function')rpAc();
  if(id==='analiz-raporlari'&&typeof anAc==='function')anAc();
  if(id==='faturalar'&&typeof fatGorunumListe==='function')fatGorunumListe(typeof _aktifFatTab!=='undefined'?_aktifFatTab:'alis');
  if(id==='urun-teklif-gonder'&&typeof utgBaslat==='function')utgBaslat();
  if(id==='ym-urun-sayim'&&typeof ymSayimSatirRender==='function')ymSayimSatirRender();
};
window.tanimTab=function(id,btn){document.querySelectorAll('#tanimlar .tab').forEach(b=>b.classList.remove('active'));document.querySelectorAll('#tanimlar .tab-panel').forEach(p=>p.classList.remove('active'));document.getElementById('tt-'+id)?.classList.add('active');btn.classList.add('active');};
