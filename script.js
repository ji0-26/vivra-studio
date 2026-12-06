// 이미지 경로: JSFiddle에서는 온라인 URL 또는 이미지 데이터 주소로 교체
const images = Object.fromEntries(['hero','anima-1','anima-2','anima-3','anima-4'].map(k=>[k,`images/${k}.jpg`]));
const $ = s=>document.querySelector(s);
document.querySelectorAll('[data-img]').forEach(img=>img.src=images[img.dataset.img]);
// U5, U6: 3초마다 이미지 변경, 정지 가능
const slides=[...document.querySelectorAll('.banner__slides img')];let current=0,timer=null;
slides.forEach((img,i)=>{const b=document.createElement('button');b.className='dot';b.setAttribute('aria-label',`${i+1}번 사진`);b.onclick=()=>show(i);$('#dots').append(b)});
function show(i){current=i%slides.length;slides.forEach((img,n)=>{img.classList.toggle('is-active',n===current);img.setAttribute('aria-hidden',String(n!==current))});[...$('#dots').children].forEach((b,n)=>{b.classList.toggle('is-active',n===current);b.setAttribute('aria-pressed',String(n===current))});$('#number').textContent=`0${current+1} / 04`}
function stop(){clearInterval(timer);timer=null;$('#pause').textContent='▶ Play'}
function start(){stop();timer=setInterval(()=>show(current+1),3000 /* 이미지 전환 간격: 3초 */);$('#pause').textContent='Ⅱ Pause'}
$('#pause').onclick=()=>timer?stop():start();show(0);
// 별도 화면 라우팅: URL 해시가 바뀌며 홈 전체가 구매 화면으로 교체됨
function route(){const product=location.hash==='#product';$('#homeView').hidden=product;$('#productView').hidden=!product;document.title=product?'Anima — VIVRA':'VIVRA — Life in form';if(product){stop();window.scrollTo(0,0)}else{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!timer)start();const target=['#about','#anima'].includes(location.hash)?$(location.hash):null;requestAnimationFrame(()=>target?target.scrollIntoView():window.scrollTo(0,0))}}
window.addEventListener('hashchange',route);route();
// 구매 페이지 썸네일: DOM 반복 생성
['anima-1','anima-2','anima-3','anima-4'].forEach((key,i)=>{const b=document.createElement('button');const img=document.createElement('img');img.src=images[key];img.alt=`Anima 사진 ${i+1}`;b.append(img);b.classList.toggle('is-active',i===0);b.onclick=()=>{$('#large').src=img.src;$('#largeLink').href=img.src;$('#large').alt=img.alt;[...$('#thumbs').children].forEach(x=>x.classList.toggle('is-active',x===b))};$('#thumbs').append(b)});
// D1~D5: 실제 JSON 요청, 비동기 처리, 반복 출력, 오류 안내
let price=79000;
async function loadProduct(){try{const response=await fetch('product.json');if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();price=data.price;$('#price').textContent=money(price);const details=document.createElement('details');details.open=true;const summary=document.createElement('summary');summary.textContent='제품 상세 정보';const ul=document.createElement('ul');data.details.forEach(value=>{const li=document.createElement('li');li.textContent=value;ul.append(li)});details.append(summary,ul);$('#specs').replaceChildren(details)}catch(error){$('#specs').textContent='제품 정보를 불러오지 못했습니다. HTTP 서버 또는 JSFiddle용 코드를 사용해 주세요.';console.error(error)}}
function money(n){return '₩'+n.toLocaleString('ko-KR')}loadProduct();
// 검색 폼: required와 label 연결, 검색 결과 DOM 생성
$('#search').onclick=()=>$('#searchDialog').showModal();$('#bag').onclick=()=>{renderBag();$('#bagDialog').showModal()};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#searchForm').onsubmit=e=>{e.preventDefault();const q=$('#query').value.trim().toLowerCase();const result=$('#result');result.replaceChildren();if(q&&['anima','vivra','고글','애니마'].some(k=>k.includes(q))){const a=document.createElement('a');a.href='#product';a.textContent='Anima — '+money(price)+' ↗';a.onclick=()=>$('#searchDialog').close();result.append(a)}else result.textContent='검색 결과가 없습니다.'};
// 장바구니와 U4: 추가 안내가 2초 후 사라짐
let quantity=0,noticeTimer;function renderBag(){$('#count').textContent=quantity;const box=$('#bagContent');box.replaceChildren();if(!quantity){box.textContent='장바구니가 비어 있습니다.';return}const img=document.createElement('img');img.src=images['anima-1'];img.alt='Anima';const p=document.createElement('p');p.textContent=`Anima / Silver × ${quantity} · ${money(price*quantity)}`;const remove=document.createElement('button');remove.textContent='수량 1개 삭제';remove.onclick=()=>{quantity--;renderBag()};box.append(img,p,remove)}
function add(){quantity+=Number($('#qty').value);renderBag();$('#notice').textContent='장바구니에 담았습니다.';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',2000)}$('#add').onclick=add;$('#buy').onclick=()=>{add();$('#bagDialog').showModal();const p=document.createElement('p');p.textContent='가상 스토어입니다. 실제 결제는 진행되지 않습니다.';$('#bagContent').append(p)};

// 홍보 창: 홈에서는 고정 표시, 구매 화면에서는 숨김. 닫으면 새로고침 전까지 숨김.
let promoDismissed = false;
function updatePromo() {
  $('#promo').hidden = promoDismissed || location.hash === '#product';
}
$('#promoClose').addEventListener('click', () => {
  promoDismissed = true;
  updatePromo();
  $('.header__logo').focus({preventScroll:true});
});
window.addEventListener('hashchange', updatePromo);
updatePromo();

// 최초 화면의 오른쪽 하단을 기준으로 스크롤만큼 위로 이동한다.
// 헤더 아래에 닿으면 더 이상 올라가지 않도록 Math.max로 제한한다.
function positionPromo() {
  const promo = $('#promo');
  if (promo.hidden) return;
  const headerBottom = $('.header').getBoundingClientRect().bottom;
  const initialTop = window.innerHeight - promo.offsetHeight - 24;
  const top = Math.max(headerBottom + 12, initialTop - window.scrollY);
  promo.style.setProperty('--promo-top', `${top}px`);
}
window.addEventListener('scroll', positionPromo, {passive:true});
window.addEventListener('resize', positionPromo);
window.addEventListener('hashchange', () => requestAnimationFrame(positionPromo));
window.addEventListener('load', positionPromo);
positionPromo();

// 가상 브랜드 메뉴: 실제 계정이나 주문 서비스로 연결하지 않고 안내창 표시
const footerMessages = {
  Instagram: '가상 계정: @vivra.official (실제 운영 계정이 아닙니다.)',
  TikTok: '가상 계정: @vivra.official (실제 운영 계정이 아닙니다.)',
  YouTube: '가상 채널: VIVRA Official (실제 운영 채널이 아닙니다.)',
  '문의하기': '가상 문의 이메일: contact@vivra.example',
  '1:1 문의': '가상 문의 이메일: contact@vivra.example',
  '이벤트': 'Anima 컬렉션을 만나보세요. 상단 Anima 메뉴에서 확인할 수 있습니다.'
};
document.querySelectorAll('[data-footer]').forEach(button => {
  button.addEventListener('click', () => {
    const name = button.dataset.footer;
    $('#footerDialogTitle').textContent = name;
    $('#footerDialogText').textContent = footerMessages[name] || 'VIVRA는 가상 디자인 프로젝트로 실제 주문, 배송 및 관련 서비스는 제공하지 않습니다.';
    $('#footerDialog').showModal();
  });
});
