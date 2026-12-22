self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('GreenCorridor AI',{body:'Training activity updated. Sign in to review.',tag:'gc-training'})))
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil(clients.openWindow('/#app-login'))
})
