import test_haevichi
# Reuse the local HTTP fixture and isolated browser.
class HeaderBookingTests(test_haevichi.DemoTests):
 def setUp(self):
  super().setUp()
  self.context.unroute('**/*')
  def route(r):
   if r.request.url.startswith(self.base):return r.continue_()
   if r.request.resource_type=='script':
    return r.fulfill(status=200,content_type='application/javascript',body='window.Swiper=class{constructor(){this.on=()=>{};this.slideTo=()=>{};this.update=()=>{};this.destroy=()=>{};this.autoplay={stop(){},start(){}}}};window.AOS={init(){},refresh(){}};')
   return r.abort()
  self.context.route('**/*',route)
 def test_05_header_overlap(self):
  for route in ('index.html','facility.html','hoteloverview.html','reservation.html'):
   for w in (1280,1366,1440,1536,1920):
    self.page.set_viewport_size({'width':w,'height':900});self.goto(route)
    b=self.page.evaluate('''()=>{const m=document.querySelector('.main-menu,.hd-main-nav ul').getBoundingClientRect(),u=document.querySelector('.utility-menu,.hd-header-right').getBoundingClientRect();return [m.right,u.left]}''')
    self.assertLessEqual(b[0],b[1],(route,w,b))
 def test_06_home_calendar_search(self):
  self.page.set_viewport_size({'width':1366,'height':900});self.goto('index.html')
  self.click('.select-hotel a');self.click('.hotel-popup [value=resort]');self.click('.hotel-popup .select-btn')
  self.assertTrue(self.page.locator('.date-popup').is_visible())
  self.assertGreater(self.page.locator('[data-date]').count(),55)
  r=self.page.locator('.date-popup').bounding_box();self.assertGreaterEqual(r['y'],0)
  self.page.locator('[data-date]:not([disabled])').nth(1).click()
  self.page.locator('[data-date]:not([disabled])').nth(4).click()
  self.click('.date-popup .select-btn');self.click('.room-popup .select-btn');self.click('.re-right button')
  self.url('reservation.html');self.assertIn('Haevichi Resort Jeju',self.page.locator('.hd-search-summary').inner_text())
  self.assertEqual(self.page.locator('.hd-room-card').count(),10)
  self.goto('index.html');self.click('.header-right .reservation-button');self.url('reservation.html')
  self.assertTrue(self.page.get_by_role('dialog').is_visible())
 def test_07_membership_hover_and_mobile(self):
  for route in ('index.html','facility.html','membership.html'):
   self.page.set_viewport_size({'width':1440,'height':900});self.goto(route)
   link=self.page.locator('.main-menu-item .desktop-main-menu-link',has_text='멤버십')
   link.hover()
   self.assertTrue(self.page.locator('#membership-submenu').is_visible())
   self.assertEqual(self.page.locator('#membership-submenu a').count(),2)
   self.assertNotEqual(link.evaluate("(e)=>getComputedStyle(e).textDecorationLine"),'underline')
  self.page.set_viewport_size({'width':390,'height':844});self.goto('index.html')
  self.click('.mobile-menu-button')
  self.click('[aria-controls=membership-submenu]')
  self.assertTrue(self.page.locator('#membership-submenu').is_visible())
  self.page.locator('#membership-submenu a').last.click()
  self.page.wait_for_url('**/membership.html#rollinghills-membership')
  self.assertTrue(self.page.locator('#rollinghills-membership').is_visible())
 def test_08_session_header_and_dropdown_padding(self):
  self.goto('login.html');self.click('[data-action=demo-login]');self.url('mypage.html')
  self.assertEqual(self.page.locator('.hd-header-right a[data-demo-logout]').inner_text(),'로그아웃')
  for route in ('index.html','facility.html','reservation.html'):
   self.goto(route)
   self.assertGreater(self.page.locator('header a[data-demo-logout]').count(),0)
  self.click('[data-action=search]')
  d=self.page.get_by_role('dialog')
  self.assertTrue(d.is_visible())
  for select in d.locator('select').all():
   self.assertIn("14px",select.evaluate("(e)=>getComputedStyle(e).backgroundPosition"))
   self.assertEqual(select.evaluate("(e)=>getComputedStyle(e).paddingRight"),'40px')
  self.click('[data-action=dialog-close]');self.click('.hd-header-right a[data-demo-logout]');self.url('login.html')
  self.assertEqual(self.page.locator('.hd-header-right a[href="./login.html"]').inner_text(),'로그인')
  self.page.set_viewport_size({'width':390,'height':844})
  self.click('[data-action=demo-login]');self.url('mypage.html')
  self.assertEqual(self.page.locator('.hd-bottom-nav a[data-demo-logout] span').last.inner_text(),'로그아웃')
 def test_09_mobile_home_booking_card(self):
  self.page.set_viewport_size({'width':360,'height':740})
  self.goto('index.html');self.assertTrue(self.page.locator('.reservation-wrap').is_visible())
  self.assertTrue(self.page.locator('.mobile-guest-summary').is_visible())
  self.click('.select-hotel a');self.assertTrue(self.page.locator('.hotel-popup').is_visible())
  self.click('.hotel-popup [value=resort]');self.click('.hotel-popup .select-btn')
  self.assertTrue(self.page.locator('.date-popup').is_visible())
  self.page.locator('[data-date]:not([disabled])').nth(1).click();self.page.locator('[data-date]:not([disabled])').nth(4).click()
  self.click('.date-popup .select-btn');self.assertTrue(self.page.locator('.room-popup').is_visible())
  self.click('.room-popup .select-btn');self.click('.mobile-guest-summary');self.assertTrue(self.page.locator('.room-popup').is_visible())
  self.click('.room-popup .select-btn');self.click('.re-right button');self.url('reservation.html')
  self.assertIn('Haevichi Resort Jeju',self.page.locator('.hd-search-summary').inner_text())
 def test_10_mobile_legacy_pages(self):
  for w in (360,390,768):
   self.page.set_viewport_size({'width':w,'height':844})
   for route in ('index.html','offers.html','hoteloverview.html','resortoverview.html','dining.html','wedding_business.html','facility.html','facility-ss.html','membership.html'):
    self.goto(route);self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),w+1,(route,w))
  self.page.set_viewport_size({'width':390,'height':844});self.goto('offers.html')
  self.click('[data-offer-filter=hotel]');self.assertEqual(self.page.locator('.offers-card:visible').count(),2)
  self.click('[data-offer-filter=all]');self.assertEqual(self.page.locator('.offers-card:visible').count(),8)
  self.goto('dining.html');self.click('[data-dining-filter=bakery-bar]');self.assertTrue(self.page.locator('#bakery-bar').is_visible());self.assertFalse(self.page.locator('#restaurant .dining-list').is_visible())

  self.goto('facility.html');self.click('.mobile-pool-link');self.url('facility-ss.html')
 def test_11_facility_available_routes_only(self):
  # Keep the real indoor detail and section navigation; unavailable details are plain text.
  from pathlib import Path
  import re
  for path in Path(test_haevichi.ROOT).glob('*.html'):
   menu=re.search(r'<div class="mega-menu facility-mega-menu".*?</div>',path.read_text(),re.S)
   if not menu:continue
   markup=menu.group()
   self.assertEqual(markup.count('class="mega-submenu-label"'),12,path.name)
   self.assertNotIn('href="#"',markup,path.name)
   self.assertEqual(markup.count('href="./facility-ss.html"'),1,path.name)
   self.assertEqual(markup.count('href="./facility.html#'),4,path.name)
  for width in (1440,390):
   self.page.set_viewport_size({'width':width,'height':900});self.goto('index.html')
   if width==390:
    self.click('.mobile-menu-button');self.click('[aria-controls=facility-submenu]')
   else:self.page.locator('.desktop-main-menu-link',has_text='부대시설').hover()
   menu=self.page.locator('#facility-submenu')
   self.assertTrue(menu.is_visible())
   outdoor=menu.locator('.mega-submenu-label',has_text='트윈 풀 (야외)')
   self.assertTrue(outdoor.is_visible())
   self.assertEqual(outdoor.evaluate('(e)=>e.tagName'),'SPAN')
   old=self.page.url;outdoor.click();self.assertEqual(self.page.url,old)
   menu.get_by_role('link',name='트윈 풀 (실내)',exact=True).click();self.url('facility-ss.html')
   self.goto('facility.html')
   self.assertEqual(self.page.locator('.facility-card').count(),13)
   self.assertEqual(self.page.locator('.facility-card .btn a').count(),1)
   self.assertEqual(self.page.locator('.facility-card a[href="#"]').count(),0)
   if width==390:self.click('.mobile-pool-link')
   else:
    self.page.locator('.facility-card').filter(has=self.page.locator('img[alt="트윈 풀 (실내)"]')).hover()
    self.click('.facility-card .btn a')
   self.url('facility-ss.html')

 def test_12_home_room_and_facility_claims(self):
  for width in (1440,390):
   self.page.set_viewport_size({'width':width,'height':900})
   self.goto('index.html')
   room=self.page.locator('.room-type-hotel .room-info-list').first
   self.assertTrue(room.is_visible())
   self.assertEqual(room.locator('dd').all_text_contents(),['킹 베드 1개','오션뷰','2인 (최대 3인)','93.0㎡'])
   self.page.locator('.room-tab-menu li').nth(1).click()
   self.assertTrue(self.page.locator('.room-type-resort .room-info-list').first.is_visible())
   self.assertIn('106.0㎡',self.page.locator('.room-type-resort .room-info-list').first.inner_text())
   self.assertEqual(self.page.locator('.facility-list-wrap a[href="#"]').count(),0)
   self.click('.facility-wrap .more-btn a');self.url('facility.html')
   self.goto('facility-ss.html')
   self.assertNotIn('14:00 ~ 22:00',self.page.locator('main').inner_text())
   self.assertIn('06:30 ~ 22:00',self.page.locator('main').inner_text())
   self.assertIn('투숙객 전용',self.page.locator('main').inner_text())
   self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),width+1)
