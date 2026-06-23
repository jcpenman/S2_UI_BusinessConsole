
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

(function() {
  'use strict';
  
  //To register Service Worker
  if('serviceWorker' in navigator) {  
	navigator.serviceWorker.register('/wmbcgadgets/script/WebMethodsBCWorker.js', {scope:'/'}).then(function(registration) {
    // Registration was successful
    console.log('ServiceWorker registration successful with scope: ',  registration.scope);
    }).catch(function(err) {
		// registration failed 
		console.log('ServiceWorker registration failed: ', err);
    });
  }
})();