"""Local browser journey tests: CHROMIUM_PATH=/path/to/chromium python3 -m unittest discover -s tests -v"""
import functools,http.server,threading,unittest,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class DemoTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT)))
  threading.Thread(target=cls.server.serve_forever,daemon=True).start();cls.base=f'http://127.0.0.1:{cls.server.server_port}/'
  cls.pw=sync_playwright().start();opts={'args':['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']}
  if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
  cls.browser=cls.pw.chromium.launch(**opts)
 @classmethod
 def tearDownClass(cls):
  cls.browser.close();cls.pw.stop();cls.server.shutdown();cls.server.server_close()
 def setUp(self):
  self.context=self.browser.new_context(viewport={'width':1440,'height':900})
  # Keep tests independent of optional CDN fonts/libraries. The native demo does not need them.
  self.context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(self.base) else route.abort())
  self.page=self.context.new_page();self.errors=[]
  self.page.on('pageerror',lambda e:self.errors.append(str(e)))
  self.page.on('response',lambda r:self.errors.append(str(r.status)+' '+r.url) if r.status>=400 and r.url.startswith(self.base) else None)
 def tearDown(self):
  self.context.close();self.assertEqual(self.errors,[])
 def goto(self,route):self.page.goto(self.base+route,wait_until='domcontentloaded')
 def click(self,sel):self.page.locator(sel).first.click()
 def url(self,path):self.page.wait_for_url('**/'+path+'*')
 def test_01_new_pages(self):
  for width in (360,768,1440,1920):
   self.page.set_viewport_size({'width':width,'height':900})
   for route in ['reservation.html','room-detail.html?room=superior','room-compare.html','login.html','login.html?tab=guest','mypage.html','concierge.html','happy-service.html','bike-rental.html','luggage-storage.html','reservation-history.html']:
    self.goto(route)
    self.assertEqual(self.page.locator('h1').count(),1,route)
    self.assertEqual(self.page.locator('main').count(),1,route)
    self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),width+1,route+' '+str(width))
 def test_02_conditions_comparison(self):
  self.goto('reservation.html')
  self.assertEqual(self.page.locator('.hd-room-card').count(),11)
  for room in ['superior','deluxe','executive']:self.click('[data-action=compare-toggle][data-room-id='+room+']')
  self.assertIn('3/3',self.page.locator('.hd-compare-tray').inner_text())
  self.click('[data-action=compare-toggle][data-room-id=ondol]')
  self.assertIn('최대 3개',self.page.locator('.hd-toast').inner_text())
  self.click('[data-action=compare-open]');self.url('room-compare.html')
  self.assertEqual(self.page.locator('.hd-compare-table thead th').count(),4)
  self.goto('reservation.html');self.click('[data-action=property][data-value=resort]')
  self.assertEqual(self.page.locator('.hd-room-card').count(),10);self.assertIn('3/3',self.page.locator('.hd-compare-tray').inner_text())
  self.click('[data-action=search]');d=self.page.get_by_role('dialog');d.locator('select[name=property]').select_option('rolling');d.get_by_role('button',name='검색하기').click()
  self.assertIn('선택한 숙소의 객실 정보가 없습니다.',self.page.locator('main').inner_text())
 def test_03_booking_complete_lookup_cancel(self):
  self.goto('reservation.html')
  self.click('[data-action=search]');d=self.page.get_by_role('dialog')
  d.locator('select[data-counter=adults]').first.select_option('3')
  d.locator('select[data-counter=children]').first.select_option('1')
  d.get_by_role('button',name='검색하기').click()
  self.assertTrue(self.page.locator('[data-action=room-rates][data-room-id=superior]').is_disabled())
  self.click('[data-action=room-rates][data-room-id=family]')
  self.click('[data-action=plan][data-room-id=family][data-plan=room-only]');self.click('[data-action=booking-mode][data-value=guest]');self.url('reservation-guest.html')
  self.assertIn('패밀리 스위트',self.page.locator('.hd-book-summary').inner_text())
  self.click('[data-action=fill-demo]');self.page.locator('#hd-promo').fill('HAEVICHI5');self.click('[data-action=promo]')
  self.assertIn('5% 적용',self.page.locator('#hd-promo-status').inner_text())
  self.page.locator('#hd-all-terms').check();self.click('button[type=submit]');self.url('reservation-confirm.html')
  self.assertIn('성인 3명 · 어린이 1명',self.page.locator('main').inner_text())
  self.click('[data-action=confirm]');self.url('reservation-complete.html')
  self.assertIn('패밀리 스위트',self.page.locator('main').inner_text());self.assertIn('실제 예약 및 이메일 발송',self.page.locator('main').inner_text())
  self.page.get_by_role('link',name='예약조회',exact=True).last.click();self.url('login.html')
  self.click('[data-action=fill-lookup]');self.click('button[type=submit]');self.url('reservation-history.html')
  self.assertIn('패밀리 스위트',self.page.locator('main').inner_text())
  self.goto('mypage.html');self.click('table [data-action=cancel-booking]');self.click('[data-action=cancel-confirm]')
  self.assertIn('예약취소',self.page.locator('table tbody').inner_text())
  self.page.reload();self.assertIn('예약취소',self.page.locator('table tbody').inner_text())
 def test_04_mobile_and_gallery(self):
  self.page.set_viewport_size({'width':360,'height':780})
  self.goto('reservation.html');self.click('[data-action=room-rates][data-room-id=deluxe]')
  self.click('[data-action=plan][data-room-id=deluxe][data-plan=breakfast]');self.click('[data-action=booking-mode][data-value=guest]');self.url('reservation-guest.html')
  self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),361)
  self.click('[data-action=fill-demo]');self.page.locator('#hd-all-terms').check();self.click('button[type=submit]');self.url('reservation-confirm.html')
  self.click('[data-action=confirm]');self.url('reservation-complete.html')
  self.assertIn('디럭스',self.page.locator('main').inner_text())
  self.goto('room-detail.html?room=ocean');self.click('[data-action=gallery][data-value="1"]')
  self.assertIn('6bca1f86eecc17db',self.page.locator('.hd-gallery-main').get_attribute('src'))
  self.click('[data-action=amenity][data-value="1"]');self.assertIn('욕조',self.page.locator('#hd-amenities').inner_text())
  self.goto('concierge.html');floor=self.page.locator('.hd-floor-tabs button');self.assertTrue(floor.first.is_enabled());self.assertTrue(all(floor.nth(i).is_disabled() for i in range(1,4)));self.assertNotIn('Figma',self.page.locator('main').inner_text());self.page.get_by_role('link',name='대여/이용정보　→').first.click();self.url('happy-service.html')
  self.assertIn('해피 키즈 렌탈 서비스',self.page.locator('main').inner_text())

 def test_05_cross_property_and_booking_methods(self):
  for width in (1440,390):
   self.page.set_viewport_size({'width':width,'height':900})
   self.page.evaluate("sessionStorage.clear()") if self.page.url!='about:blank' else None
   self.goto('reservation.html?property=hotel')
   self.click('[data-action=compare-toggle][data-room-id=ocean]')
   self.click('[data-action=property][data-value=resort]')
   self.assertIn('1/3',self.page.locator('.hd-compare-tray').inner_text())
   specs=self.page.locator('.hd-room-card .hd-spec').all_text_contents()
   self.assertEqual(len(specs),10);self.assertTrue(all('㎡' in x and '객실별 상이' not in x and '면적 문의' not in x for x in specs))
   self.click('[data-action=compare-toggle][data-room-id=junior]')
   self.click('[data-action=compare-toggle][data-room-id=grand]')
   self.click('[data-action=compare-open]');self.url('room-compare.html')
   compare=self.page.locator('.hd-compare-table').inner_text()
   for value in ('호텔','리조트','93.0㎡','106.0㎡','킹 베드 2개','킹 베드 1개 + 온돌방'):
    self.assertIn(value,compare)
   self.goto('reservation.html?property=hotel')
   self.click('[data-action=room-rates][data-room-id=ocean]')
   self.click('[data-action=plan][data-room-id=ocean][data-plan=member]')
   d=self.page.get_by_role('dialog',name='예약 방식 선택')
   self.assertTrue(d.is_visible())
   self.assertIn('비회원으로 예약하기',d.inner_text())
   self.assertIn('회원으로 예약하기',d.inner_text())
   self.click('[data-action=booking-mode][data-value=guest]');self.url('reservation-guest.html')
   self.assertIn('961,100원',self.page.locator('#hd-total').inner_text())  # non-member 2 nights
   self.goto('reservation.html?property=hotel')
   self.click('[data-action=room-rates][data-room-id=ocean]')
   self.click('[data-action=plan][data-room-id=ocean][data-plan=member]')
   self.click('[data-action=booking-mode][data-value=member]');self.url('login.html')
   self.assertIn('next=reservation',self.page.url)
   self.click('[data-action=demo-login]');self.url('reservation-guest.html')
   self.assertIn('843,800원',self.page.locator('#hd-total').inner_text())
   self.click('[data-action=fill-demo]');self.page.locator('#hd-promo').fill('HAEVICHI5');self.click('[data-action=promo]')
   total=self.page.locator('#hd-total').inner_text()
   self.page.locator('#hd-all-terms').check();self.click('button[type=submit]');self.url('reservation-confirm.html')
   self.assertIn(total,self.page.locator('.hd-record').inner_text())
   self.assertIn('회원',self.page.locator('.hd-record').inner_text())
   self.click('[data-action=confirm]');self.url('reservation-complete.html')
   self.assertIn(total,self.page.locator('.hd-record').inner_text())
   self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),width+1)

 def test_06_resort_capacity(self):
  self.goto('reservation.html?property=resort')
  self.click('[data-action=search]');d=self.page.get_by_role('dialog')
  d.locator('select[data-counter=adults]').first.select_option('4')
  d.locator('select[data-counter=children]').first.select_option('2')
  d.get_by_role('button',name='검색하기').click()
  self.assertTrue(self.page.locator('[data-action=room-rates][data-room-id=junior]').is_disabled())
  self.assertTrue(self.page.locator('[data-action=room-rates][data-room-id=stone]').is_disabled())
  self.assertTrue(self.page.locator('[data-action=room-rates][data-room-id=grand]').is_enabled())
  self.click('[data-action=room-rates][data-room-id=grand]')
  self.click('[data-action=plan][data-room-id=grand][data-plan=room-only]')
  self.click('[data-action=booking-mode][data-value=guest]');self.url('reservation-guest.html')
  self.assertIn('성인 4',self.page.locator('.hd-book-summary').inner_text())
  self.assertIn('어린이 2',self.page.locator('.hd-book-summary').inner_text())
