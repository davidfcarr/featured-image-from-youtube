/**
 * BLOCK: blocks
 *
 * Registering a basic block with Gutenberg.
 * Simple block, renders and saves the same content without any interactivity.
 */

//  Import CSS.
import './editor.scss';
import './style.scss';

const { __ } = wp.i18n; // Import __() from wp.i18n
const { subscribe } = wp.data;
const { RadioControl } = wp.components;
const el = wp.element.createElement;
const withState = wp.compose.withState;
const withSelect = wp.data.withSelect;
const withDispatch = wp.data.withDispatch;

wp.hooks.addFilter(
    'editor.PostFeaturedImage',
    'enchance-featured-image/disable-featured-image-control',
    wrapPostFeaturedImage
);

function wrapPostFeaturedImage( OriginalComponent ) {
    return function( props ) {
        return (
            el(
                wp.element.Fragment,
                {},
                '',
                el(
                    OriginalComponent,
                    props
                ),
                el(
                    YouTubeCustom
                )
            )
        );
    }
}

let new_youtube_image_added = false;

function setYouTubeFeatured( url = '') {
var id = url.replace('/','');
document.getElementById(id).innerHTML = 'Fetching: '+url;
const myHeaders = new Headers();
myHeaders.append('X-WP-Nonce', ythumb.pizza);
const formData = new FormData();
formData.append('url',url);
formData.append('post_id',wp.data.select("core/editor").getCurrentPostId());
const myRequest = new Request(ythumb.action, {
  method: 'POST',
  headers: myHeaders,
  body: formData,
});

fetch(myRequest)
  .then(response => {

	return response.json()

  })
  .then(data => {
	var el = document.querySelector("button.components-button.editor-post-featured-image__preview img.components-responsive-wrapper__content");
	if(data.status.indexOf('added')) {
		document.getElementById(id).innerHTML = data.status;
		if(el)
			el.setAttribute('src',url);
		else {
			el.remove();
		}
		new_youtube_image_added = true;
	}
  });
}

class YouTubeCustom extends React.Component {

    render() {
		var postcontent = wp.data.select("core/editor").getEditedPostContent();
		const regexp = /(https:\/\/www.youtube.com\/watch\?v=|https:\/\/youtu.be\/)([a-zA-Z0-9_\-]+)/g;
		const yarray = [...postcontent.matchAll(regexp)];
		const linkcount = yarray.length;
		var url = '';
		var imgchoices = [];
		var maxreschoices = [];
		var mqchoices = [];
		var altchoices = [];
		var imageoptions = [];
		for(var i = 0; i < linkcount; i++)
		{
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/maxresdefault.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Max Resolution</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/mqdefault.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Medium Quality</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/default.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Default</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/0.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Alt version</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/1.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Alt version</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/2.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Alt version</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
			url = 'http://img.youtube.com/vi/'+yarray[i][2]+'/3.jpg';
			if(!imgchoices.includes(url)) {
				imageoptions.push ({label: (<div><span id={url.replace('/','')}>Alt version</span><p><img src={url} /></p></div>), value: url});
				imgchoices.push(url);
			}
		}
			var option = '';

			return (
            (linkcount > 0) && <div id="youtube-preview-plugin">
				<h3>YouTube preview images</h3>
				<RadioControl options={imageoptions} selected={option} onChange={ (option) => setYouTubeFeatured(option) } />
			</div>
        )
    }
}

		let wasSavingPost = wp.data.select( 'core/editor' ).isSavingPost();
		let wasAutosavingPost = wp.data.select( 'core/editor' ).isAutosavingPost();
		let wasPreviewingPost = wp.data.select( 'core/editor' ).isPreviewingPost();
		// determine whether to show notice
		subscribe( () => {
			const isSavingPost = wp.data.select( 'core/editor' ).isSavingPost();
			const isAutosavingPost = wp.data.select( 'core/editor' ).isAutosavingPost();
			const isPreviewingPost = wp.data.select( 'core/editor' ).isPreviewingPost();
			
			// Save metaboxes on save completion, except for autosaves that are not a post preview.
			const shouldTriggerTemplateNotice = (
					( wasSavingPost && ! isSavingPost && ! wasAutosavingPost ) ||
					( wasAutosavingPost && wasPreviewingPost && ! isPreviewingPost )
				);

			// Save current state for next inspection.
			wasSavingPost = isSavingPost;
			wasAutosavingPost = isAutosavingPost;
			wasPreviewingPost = isPreviewingPost;
	
			if ( shouldTriggerTemplateNotice && !new_youtube_image_added ) {
				var postcontent = wp.data.select("core/editor").getEditedPostContent();
				const regexp = /(https:\/\/www.youtube.com\/watch\?v=|https:\/\/youtu.be\/)([a-zA-Z0-9_\-]+)/g;
				const yarray = [...postcontent.matchAll(regexp)];
				if(yarray.length > 0)
				{
					wp.data.dispatch('core/notices').createNotice(
						'info', // Can be one of: success, info, warning, error.
						__('See Featured Image panel of sidebar if you want to add the YouTube preview image'), // Text string to display.
						{
							id: 'youtube-prompt', //assigning an ID prevents the notice from being added repeatedly
							isDismissible: true, // Whether the user can dismiss the notice.
							// Any actions the user can perform.
							actions: [
							]
						}
					);
				}

			}//trigger template notice
} );//end subscribe