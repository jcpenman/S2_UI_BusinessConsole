// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * Utiliy to handle notifications , maintain in a queue
 * 
 * and render
 * 
 * @author inrra
 */
(function( $ )
	{	
	// Using it without an object
	$.notify = function(note, options, callback) { return $.fn.notify(note, options, callback); };
	$.fn.notify = function(note, options, callback) 
		{
		// Default settings
		var position = 'top-right'; // top-left, top-right, bottom-left, or bottom-right
		
		var settings =
			{
			'speed'			:	'slow',	 // animations: fast, slow, or integer
			'autoclose'		:	4000,  // integer or false
			'type'			:   'success'
			};
		
		// Passing in the object instead of specifying a note
		if(!note)
			{ note = this.html(); }
		if(options)
			{ $.extend(settings, options); }
		
		// Variables
		var display = true;
		
		// Unique ID
		var uniqID = Math.floor(Math.random()*99999);
		
		// Make sure the notify queue exists
		/*if(!$('body').find('.notify-queue').html())
			{ $('body').prepend('<div class="notify-queue"></div>'); }*/
		
		// Can it be displayed?
		if(display)
			{
			var type = "";
			var msgHeader="";	
			var img="";
			if(settings['type']=="success"){
				type="alert-success";
				msgHeader=NotificationMessageConstants.SUCCESS;
				img="ok-sign";
		    }else if(settings['type']=="warn"){
				type="alert-warning";
				msgHeader=NotificationMessageConstants.WARNING;
				img="exclamation-sign";
			}else if(settings['type']=="info"){
				type="alert-info";
				msgHeader=NotificationMessageConstants.INFORMATION;
				img="info-sign";
			}else if(settings['type']=="error"){
				type="alert-danger";
				msgHeader=NotificationMessageConstants.ERROR;
				img="remove-sign";
			}
			
				//if($('.notify-queue').children().length==0){
					$('.notify-queue').prepend('<div class="alert '+type+'" alert-dismissable" id="'+uniqID+'" notify-source="'+settings['source']+'"></div>');
					$('#' + uniqID).append('<button type="button" class="close hide-panel close-icon-'+uniqID+'" data-dismiss="alert" aria-hidden="true" >&times;</button>');
					
					if(note && note.stackTrace && note.stackTrace.stack){
						$('#' + uniqID).append('<i class="fa fa-2x fa-stack-exchange bc-stacktrace" src="" alt="" style="display: inline-block;float: right;cursor: pointer;"></i>');
					}
					
					var message = "";
					if(note && note.constructor == String ){
						message = note;
					}else if(note && note.constructor == Object && note.message){
						message = note.message;
					}
					
					var msgText = '<div class="hide-panel close-icon-'+uniqID+'" id="'+uniqID+'"><span class="glyphicon glyphicon-'+img+'"></span><strong>'+msgHeader+'</strong> '+message;
					
					if(note && note.source){
						msgText +=  '<div class="bc-origin-block" style="display:none;"> <br><strong> Origin ' +'</strong> '+note.source + '</div>';
					}
					
					if(note && note.stackTrace && note.stackTrace.stack){
						msgText +=  '<div class="bc-stacktrace-block" style="display:none;"> <br><strong> StackTrace ' +'</strong> '+note.stackTrace.stack + '</div>';
					}
					if(settings['details']){
						$('#' + uniqID).append('<span id="caret-'+uniqID+'" class="notification-caret caret-'+uniqID+'"></span>');
						msgText+='<div class="notification-panel-body panel-body-'+uniqID+'">'+settings['details']+'</div>';
					}
					msgText+="</div>";
					$('#' + uniqID).append(msgText);
					
					$('.notify-queue .close').unbind("click").click(function(){
						var notificationChildren = $('.notify-queue').children();
						if(notificationChildren && notificationChildren.length <=1 && !$('.notify-queue').hasClass("hide")){
							$('.notify-queue').addClass('hide');
						}
					});
					
					$('.bc-stacktrace').unbind("click").click(function(){
						$(this).closest(".alert").find(".bc-origin-block").toggle();
						$(this).closest(".alert").find(".bc-stacktrace-block").toggle();
					});
					
					// Smoother animation
					var height = 40;
					$('#' + uniqID).slideDown(settings['speed']);
					//$('.close-icon-' + uniqID).show('slow');
					$('.close-icon-' + uniqID).slideDown(settings['speed']);
					display = true;
				//}
			}
		
		// Listeners
		$('.notify').ready(function()
			{
			// If 'autoclose' is enabled, set a timer to close the notify
			if(settings['autoclose'] && settings['type']=="success")
				{ $('#' + uniqID).delay(settings['autoclose']).fadeOut(settings['speed'],function(){ // call back method to remove the notification from DOM.
					$(this).remove();
					var notificationChildren = $('.notify-queue').children();
					if(notificationChildren && notificationChildren.length <1 && !$('.notify-queue').hasClass("hide")){
						$('.notify-queue').addClass('hide');
					}
				}); }
			});
		
			$('.caret-'+uniqID).each(function(){
				$(this).unbind('click').click(function(evt){
					$('.panel-body-'+uniqID).slideToggle("slow");
					evt.preventDefault();
					$(this).toggleClass("caret-up");
				});
			});
		// Callback data
		var response = 
			{
			'id'		:	uniqID,
			'displayed'	: 	display,
			}
		
		// Callback function?
		if(callback)
			{ callback(response); }
		else
			{ return(response); }
		
		}
	})( jQuery );
