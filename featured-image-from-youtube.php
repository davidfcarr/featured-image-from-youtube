<?php

/*

Plugin Name: Featured Image from YouTube

Plugin URI: http://www.rsvpmaker.com

Description: Quickly add a featured image to posts that include YouTube videos by retrieving the featured image from the YouTube service.

Author: David F. Carr

Author URI: http://www.carrcommunications.com

Version: 1.7

*/

include "blocks/plugin.php";

function youtube_thumbnail_from_api($image, $post_id) {

    require_once(ABSPATH . 'wp-admin/includes/media.php');

    require_once(ABSPATH . 'wp-admin/includes/file.php');

    require_once(ABSPATH . 'wp-admin/includes/image.php');

    $attach_id = media_sideload_image($image, $post_id, 'youtube thumbnail for '.$image, 'id' );

    if($attach_id) {

        update_post_meta($post_id,'_thumbnail_id',$attach_id);

        return $attach_id;

    }

    return false;

}



class YThumb_Controller extends WP_REST_Controller {

    public function register_routes() {



        $namespace = 'ythumb/v1';

        $path = 'set';

    

        register_rest_route( $namespace, '/' . $path, [

    

          array(    

            'methods'             => WP_REST_Server::CREATABLE,

            'callback'            => array( $this, 'get_items' ),

            'permission_callback' => array( $this, 'get_items_permissions_check' )

            ),

            ]);

        }

    

      public function get_items_permissions_check($request) {

        return (current_user_can('edit_posts'));

      }



    public function get_items($request) {

  $image = esc_url_raw( $request->get_param( 'url' ) );

  $post_id = absint( $request->get_param( 'post_id' ) );

    if(!$image || !$post_id)

        return;

    $response["url"] = $image;

    $attach_id = youtube_thumbnail_from_api($image, $post_id);

    $response['status'] = ($attach_id) ? 'Thumbnail image added' : 'Something glitched';

      return new WP_REST_Response($response, 200);

    }

}



add_action('rest_api_init', function () {

    $ythumb = new YThumb_Controller();  

    $ythumb->register_routes();

});

