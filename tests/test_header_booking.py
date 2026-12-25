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

  self.goto('facility.html');self.click('.facility-card .btn a[href="./facility-ss.html"]');self.url('facility-ss.html')
 def test_11_facility_available_routes_only(self):
  # All thirteen facility cards now have genuine detail destinations.
  from pathlib import Path
  import re
  for path in Path(test_haevichi.ROOT).glob('*.html'):
   menu=re.search(r'<div class="mega-menu facility-mega-menu".*?</div>',path.read_text(),re.S)
   if not menu:continue
   markup=menu.group()
   self.assertEqual(markup.count('href="./facility-detail.html?facility='),12,path.name)
   self.assertNotIn('class="mega-submenu-label"',markup,path.name)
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
   outdoor=menu.get_by_role('link',name='트윈 풀 (야외)',exact=True)
   self.assertTrue(outdoor.is_visible());outdoor.click();self.url('facility-detail.html')
   self.assertIn('facility=outdoor-pool',self.page.url)
   self.assertIn('트윈 풀',self.page.locator('#facility-subtitle').inner_text())
   self.goto('facility.html')
   self.assertEqual(self.page.locator('.facility-card').count(),13)
   self.assertEqual(self.page.locator('.facility-card .btn a').count(),13)
   self.assertEqual(self.page.locator('.facility-card a[href="#"]').count(),0)
   if width==390:self.click('.facility-card .btn a[href="./facility-ss.html"]')
   else:
    self.page.locator('.facility-card').filter(has=self.page.locator('img[alt="트윈 풀 (실내)"]')).hover()
    self.click('.facility-card .btn a[href="./facility-ss.html"]')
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

 def test_13_gallery_membership_inquiry_footer(self):
  for width in (390,1440):
   self.page.set_viewport_size({'width':width,'height':900})
   self.goto('reservation.html?property=hotel')
   cards=self.page.locator('.hd-membership-card')
   self.assertEqual(cards.count(),2)
   a,b=[card.bounding_box() for card in cards.all()]
   self.assertAlmostEqual(a['width'],b['width'],delta=1)
   self.assertAlmostEqual(a['height'],b['height'],delta=1)
   self.assertAlmostEqual(a['width']/a['height'],296/188,delta=.02)
   self.page.locator('.hd-membership-images img').evaluate_all('(imgs)=>Promise.all(imgs.map(img=>img.decode()))')
   self.goto('room-detail.html?room=grand')
   self.assertGreaterEqual(self.page.locator('.hd-gallery-main').evaluate('(e)=>e.naturalWidth'),1920)
   self.assertEqual(self.page.locator('.hd-gallery img').count(),1)
   self.assertEqual(self.page.locator('.hd-gallery-thumbs').count(),0)
   self.goto('room-detail.html?room=ocean')
   self.assertEqual(self.page.locator('.hd-gallery-thumbs button').count(),4)
   first=self.page.locator('.hd-gallery-thumbs button').first
   self.assertLess(first.bounding_box()['width'],180)
   self.assertEqual(first.evaluate('(e)=>getComputedStyle(e).borderTopWidth'),'0px')
   self.goto('room-detail.html?room=master')
   self.assertIn('객실 요금 문의',self.page.locator('.hd-book-panel h3').inner_text())
   self.assertNotIn('KRW',self.page.locator('.hd-book-panel h3').inner_text())
   self.click('.hd-book-panel button[data-action=contact]')
   modal=self.page.get_by_role('dialog',name='문의 안내')
   self.assertIn('064-780-8000',modal.inner_text())
   mb=modal.bounding_box();cb=modal.get_by_role('button',name='확인',exact=True).bounding_box()
   self.assertAlmostEqual(mb['x']+mb['width']/2,cb['x']+cb['width']/2,delta=2)
   self.click('.hd-contact-body button')
   self.goto('index.html')
   footer=self.page.locator('.footer-menu a')
   self.assertEqual(footer.count(),6)
   self.assertTrue(all('haevichi.com' in a.get_attribute('href') for a in footer.all()))
   footer.last.click()
   policy=self.page.get_by_role('dialog',name='이메일무단수집금지')
   self.assertTrue(policy.is_visible())
   policy.get_by_role('button',name='확인').click()

 def test_14_new_facility_detail_routes(self):
  slugs=['outdoor-pool','third-pool','spa-ara','sauna','fitness-center','tennis-court','convenience-store','business-center','marie','nolmung','entertainment-zone','gallery']
  for width in (390,1440):
   self.page.set_viewport_size({'width':width,'height':900})
   self.goto('index.html')
   self.assertEqual(self.page.locator('.facility-list-wrap .text-box .btn a').count(),10)
   self.goto('facility.html')
   self.assertEqual(self.page.locator('.facility-card .btn a').count(),13)
   for slug in slugs:
    self.goto('facility-detail.html?facility='+slug)
    self.assertTrue(self.page.locator('#facility-title').inner_text().strip())
    photo=self.page.locator('#facility-photo')
    self.assertGreater(photo.evaluate('(e)=>e.naturalWidth'),0)
    self.assertTrue(self.page.locator('#facility-guide').inner_text().strip())
    self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'),width+1)
    self.assertNotIn('Figma 시안',self.page.locator('main').inner_text())
    gallery=self.page.locator('#facility-gallery')
    btn=gallery.locator('.is-next')
    if btn.is_visible():
     old=photo.get_attribute('src');btn.click();self.assertNotEqual(photo.get_attribute('src'),old)

 def test_15_category_navigation_and_gallery(self):
  for width in (390,1440):
   self.page.set_viewport_size({'width':width,'height':900})
   self.goto('facility-ss.html')
   ref=self.page.locator('.detail-slider-wrap .swiper-slide img').first.bounding_box()
   nav=self.page.locator('.hae-category-nav')
   self.assertEqual(nav.locator('li').count(),7)
   nav.get_by_role('link',name='스파 아라',exact=True).click()
   self.url('facility-detail.html')
   self.assertEqual(self.page.locator('.hae-category-nav [aria-current=page]').inner_text(),'스파 아라')
   box=self.page.locator('.facility-gallery-frame').bounding_box()
   self.assertAlmostEqual(ref['height'],box['height'],delta=1)
   self.assertAlmostEqual(ref['width'],box['width'],delta=1)
   self.assertEqual(self.page.locator('.facility-gallery-count').count(),0)
   self.goto('facility-detail.html?facility=marie')
   self.assertEqual(self.page.locator('.hae-category-nav li').count(),3)
   self.page.locator('.hae-category-nav').get_by_role('link',name='편의점',exact=True).click()
   self.assertIn('facility=convenience-store',self.page.url)
   self.goto('luggage-storage.html')
   self.assertEqual(self.page.locator('.hae-category-nav li').count(),4)
   self.page.locator('.hae-category-nav').get_by_role('link',name='Bike Rental Service',exact=True).click()
   self.url('bike-rental.html')
   self.assertEqual(self.page.locator('.hae-category-nav [aria-current=page]').inner_text(),'Bike Rental Service')

 def test_16_detail_to_cross_property_compare(self):
  self.goto('room-detail.html?room=ocean')
  self.click('[data-detail-compare]')
  self.assertIn('1/3',self.page.locator('.hd-compare-tray').inner_text())
  self.page.locator('.hd-compare-tray').get_by_role('link',name='다른 객실 찾기').click()
  self.url('reservation.html')
  self.click('[data-action=property][data-value=resort]')
  self.page.locator('.hd-room-card[data-room=junior] h3 a').click()
  self.url('room-detail.html')
  self.click('[data-detail-compare]')
  self.assertIn('2/3',self.page.locator('.hd-compare-tray').inner_text())
  self.click('[data-action=compare-open]')
  self.url('room-compare.html')
  table=self.page.locator('.hd-compare-table')
  self.assertIn('호텔',table.inner_text())
  self.assertIn('리조트',table.inner_text())
  for label in ('침대타입','객실전망','기준인원','객실면적','1박 기준'):self.assertIn(label,table.inner_text())
