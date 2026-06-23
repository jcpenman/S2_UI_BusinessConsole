// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
* Event dispatcher class. Used by EventBus to maintain event listener queue.  Provides ability to trigger event
* based on event type.
*
*/


var EventDispatcher = Classes.extend({
    _listeners:{},
    _HTML5ListenerRegistry:[],

    /**
    * Add a listener on the event queue
    * @param type : Event type
    * @param listener : Listener callback
    */  
    addEventListener:function(type,listener){
        if(!this._listeners[type]){
            this._listeners[type] = [];
        }
        this._listeners[type].push(listener);
    },
    /**
       * Remove a listener from the event queue
       * @param type : Event type
       * @param listener : Listener callback
       */  
    removeEventListener:function(type,listener){
      if(this._listeners[type]){
        var index = this._listeners[type].indexOf(listener);
		if(index == -1 && listener && listener.getRef){
			var newRef = listener.getRef();
			for(var i=0;i<this._listeners[type].length;i++){
				if(this._listeners[type].hasOwnProperty(i) && this._listeners[type][i].getRef){
					var oldRef = this._listeners[type][i].getRef();
					if(oldRef === newRef){
						this._listeners[type].splice(i,1);
						return;
					}
				}
			}
		} else {
			//if(index!=-1){
            this._listeners[type].splice(index,1);
			//}
		}
      }
    },
    
    clearEventListener:function(type){
    	this._listeners[type] = [];
    },


    /**
    * Trigger an event to all registered listener
    * @param eventType: The type of the event. Check Constants.js for all registered event types
    * @param payLoad: The payload the can be provided  by the invoker.This will be passed to  all registered listeners
    * @param context (optional): Optional context object
    *  
    */ 
    dispatchEvent:function(eventType,payload,context,param1,param2,param3){
        var listeners;
        if (typeof eventType === 'undefined') {
            return;
          }
        if(typeof eventType !== 'string'){
            console.warn('Event Type must be string');
        }else{
            listeners = this._listeners[eventType];
            for(var key in listeners) {
            	   if(listeners.hasOwnProperty(key)) {
            	      listeners[key](eventType, payload, context,param1,param2,param3);
            	   }
            	}

            
        }
    },
    
    addHTML5EventListener : function(type,listener,transfer,context){
    	if(this._HTML5ListenerRegistry.indexOf(context)>=0){
    		window.removeEventListener(type,listener);
    	}else{
    		this._HTML5ListenerRegistry.push(context);
    	}
        window.addEventListener(type,listener,transfer);
    },
    
    removeHTML5EventListener:function(type,listener,context){
    	var index = this._HTML5ListenerRegistry.indexOf(context);
		if (index > -1) {
			this._HTML5ListenerRegistry.splice(index, 1);
		}
		window.removeEventListener(type,listener);
    },
    
    clearHTML5EventListener:function(type){

    },
    
    dispatchHTML5Event:function(messagePayload,domain){
    	if (typeof messagePayload === 'undefined' || typeof domain === 'undefined' ) {
            return;
        }else{
        	window.postMessage(messagePayload,domain);	
        }
    },
    
});


