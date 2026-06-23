// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.timeago', []).directive('timeago', ['$timeout', 'SharedService',
  function (timer, sharedService) {
    return {
        restrict: 'E, A, C',
        link: function (scope, element, attrs, controller) {
        	 var userDateTimeFormat = sharedService.getUserPreferenceByName('currentUserDateFormat').toUpperCase() + ' '
        	 		+ sharedService.getUserPreferenceByName('currentUserTimeFormat');
        	 var userTimeZone = sharedService.getUserPreferenceByName('currentUserTimeZone');
        	 var timeAgo = '';
        	 var timeStampFn = function () {
        		 if(userDateTimeFormat && userTimeZone){
        			 moment.tz.setDefault(userTimeZone);//set default timezone same as user profile
        			 timeAgo = moment(element.attr('tstamp'), userDateTimeFormat).fromNow(); 
        		 } else {
        			 timeAgo = moment(element.attr('tstamp')).fromNow(); 
        		 }
        		 element.text(timeAgo);
        	 };
        	 timer(timeStampFn, 0);
        }
    };
}
]);
