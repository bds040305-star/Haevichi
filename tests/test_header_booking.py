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
