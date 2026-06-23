// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

(function () {
   'use strict';
   /**
	 * Create a global event bus
	 * that can be injected accross multiple components
	 * inside the application
	 */
   var EventBus = Classes.extend({

       instance: new EventDispatcher(),

       /**
        * Configures and returns instance of EventBus.
        *
        * @return {EventBus}
        */
       $get: [function () {
       	   this.instance.fireEvent = this.instance.dispatchEvent;
       	   this.instance.fireHTML5Event = this.instance.dispatchHTML5Event;
           return this.instance;
       }]
   });

   angular.module('SBPM.EventBus', [])
       .provider('EventBus', EventBus);
}());
