self.addEventListener('push',event=>{
 const {title,url}=event.data.json()
 const link=new URL(url,self.location.origin)
 if(link.origin!==self.location.origin)return
 event.waitUntil(self.registration.showNotification('Martha Llano',{body:'Acabo de publicar «'+title+'».',data:link.href,tag:link.href}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 const url=new URL(event.notification.data)
 if(url.origin===self.location.origin)event.waitUntil(self.clients.openWindow(url.href))
})
