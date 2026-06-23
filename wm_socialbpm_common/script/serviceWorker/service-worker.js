
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var getQueryString = function ( field, url ) {
    var href = url ? url : window.location.href;
    var reg = new RegExp( '[?&]' + field + '=([^&#]*)', 'i' );
    var string = reg.exec(href);
    return string ? string[1] : null;
};

var cacheName = "WM SBPM";
var filesToCache = [
  '/'
];

self.addEventListener('install', function(event) {
  console.log('[ServiceWorker] Install');
  event.waitUntil(
    caches.open(cacheName).then(function(cache) {
      console.log('[ServiceWorker] Caching App Shell');
      
      return cache.addAll(filesToCache).catch(function(err) {
  		// Caching failed
  		console.log('ServiceWorker caching failed: ', err);
      });
    })
  );
});

self.addEventListener('activate', function(event) {
  console.log('[ServiceWorker] Activate');
  
});

self.addEventListener('fetch', function(event) {
	console.log('[ServiceWorker] Fetch : '+ event.request.url);
	
	event.respondWith(fetch(event.request).then(function(response){
		return response;
	}).catch(function(err) {
		console.log('Response Reading Error',err);
	}));
});